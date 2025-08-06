// Core
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';

// Third Party
import { Subject, takeUntil } from 'rxjs';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { TeamService } from 'src/app/shared/services/team/team.service';
import { Role } from 'src/app/shared/interface/enums/role.enum';
import { ProjectTeam } from 'src/app/shared/interface/team/project-team';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';

interface FileDictionary {
  [fileName: string]: string[];
}

enum EmailSource {
  Manual,
  CSV
}

@Component({
  selector: 'app-create-team',
  templateUrl: './create-team.component.html',
  styleUrls: ['./create-team.component.css'],
})
export class CreateTeamComponent implements OnDestroy, OnInit {
  createTeamForm = this.teamService.createTeamForm;
  currentStep = 1;
  stepperLabels = [
    { label: 'Enter project team name' },
    { label: 'Add Team Member' },
    { label: 'Manage Role and Give Access' },
  ];
  uploadedFileNames: string[] = [];
  fileDictionary: FileDictionary = {};
  csvFileUploadError = '';
  ATTACHMENT_FILE_SIZE_LIMIT = 1048576; // bytes
  columnHeaders = this.teamService.columnHeaders;
  pageSize = AppConstants.Pagination.pageSize;
  paginationValues = { pageIndex: 0, pageSize: this.pageSize };
  unsubscribeSubject$ = new Subject<void>();
  dataSource = [];
  totalRecords = 0;
  emailSource = EmailSource;
  dropdownItems: {id: number, name: string}[] = [];
  isActionButtonClicked = false;
  emailInvalid = false;
  createTeamDefaultRoleId: number | undefined;

  errorStates = {
    invalidEmail: false,
    invalidProjectName: false,
  };

  constructor(
    private teamService: TeamService,
    private fb: FormBuilder,
    private router: Router,
    private spinnerService: SpinnerService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    this.createTeamForm
      .get('member')
      ?.valueChanges.pipe(takeUntil(this.unsubscribeSubject$))
      .subscribe((str: string) => {
        if (str?.trim() === '') {
          this.errorStates.invalidEmail = false;
        }
      });
    this.createTeamForm
      .get('title')
      ?.valueChanges.pipe(takeUntil(this.unsubscribeSubject$))
      .subscribe((str: string) => {
        if (str?.trim() === '') {
          this.errorStates.invalidProjectName = false;
        }
      });
      this.fetchRolesDropdown();
  }

  private fetchRolesDropdown(): void {
    this.teamService.fetchAllRoles().subscribe({
      next: (roles)=> {
        this.dropdownItems = roles;
        const match = roles.find((obj) => obj.name === "Contributor");
        this.createTeamDefaultRoleId = match?.id;
      },
      error: (error)=> {
        console.log(error);
      }
    })
  }

  handleNext(): void {
    switch (this.currentStep) {
      case 1:
        const title = this.createTeamForm.get('title')?.value.trim();
        if (title === '') {
          return;
        }
        this.spinnerService.spinnerStart();
        this.teamService.checkIfProjectNameExists(title).subscribe({
          next: (data: any) => {
            if (data.isSuccess) {
              this.errorStates.invalidProjectName = false;
              this.currentStep++;
            } else {
              this.errorStates.invalidProjectName = true;
            }
          },
          error: (e) => {
            console.error(e);
          },
          complete: () => {
            this.spinnerService.spinnerTimeOut();
          }
        });
        break;
      case 2:
        this.updateExistingMembersProjectInfo();
        break;
      }
    }

    updateExistingMembersProjectInfo(): void {
    this.spinnerService.spinnerStart();
    this.teamService.fetchProjectDetails(this.createTeamForm.get('membersArray')?.value.map((item: any) => item.emailId)).subscribe({
      next: (data) => {
        const membersArray = (this.createTeamForm.get('membersArray') as FormArray).value;
        data.forEach((item) => {
          const index = membersArray.findIndex((member: any) => member.emailId === item.emailId);
          membersArray[index].projectTeams = [...membersArray[index].projectTeams, ...item.projectDetails.map((item)=> item.name)];
        });
        this.dataSource = this.createTeamForm.get('membersArray')?.value;
        this.totalRecords = this.dataSource.length;
        this.dataSource = this.dataSource.slice(0, this.pageSize);
        this.currentStep++;
      },
      error: (e) => {
        console.error(e);
      },
      complete: () => {
        this.spinnerService.spinnerTimeOut();
      }
    });
  }

  resetProjectDetails(): void {
    const membersArray = (this.createTeamForm.get('membersArray') as FormArray).value;
    membersArray.forEach((item: any) => {
      item.projectTeams = [];
    });
  }

  handleKeypress(event: any, str: string): void {
    if(event.key === ',' || event.key === ' ') {
      const emailControl = this.createTeamForm.get('member');
      const email = str.trim();
      this.errorStates.invalidEmail = !!emailControl?.invalid;
      if (emailControl?.invalid) {
        return;
      }
      if (this.isEmailDuplicate(email)) {
        this.errorStates.invalidEmail = true;
        return;
      }

    (this.createTeamForm.get('membersArray') as FormArray).push(
      this.fb.control({
        emailId: email,
        name: this.generateNameFromEmail(email),
        role: this.createTeamDefaultRoleId,
        projectTeams: [],
        source: EmailSource.Manual
      })
    );
    emailControl?.patchValue('');
    event.preventDefault();
  }
}

  handleChipDeletion(index: number): void {
    (this.createTeamForm.get('membersArray') as FormArray).removeAt(index);
  }

  resetForm(): void {
    this.currentStep = 1;
    this.createTeamForm.reset();
    (this.createTeamForm.get('membersArray') as FormArray).clear();
  }

  handleBack(): void {
    switch (this.currentStep) {
      case 2:
        this.currentStep--;
        break;
      case 3:
        this.resetProjectDetails();
        this.currentStep--;
        break;
    }
  }

  handleCancel(): void {
    this.resetForm();
    this.router.navigate(['/project-management']);
  }

  createTeam(): void {
    this.isActionButtonClicked = true;

    const projectTeam: ProjectTeam = {
      projectTeamName: this.createTeamForm.value.title,
      members: this.createTeamForm.value.membersArray.map((item: any) => {
        return {
          email: item.emailId,
          name: item.name,
          roleId: item.role,
        };
      })
    };

    if (!projectTeam.members.every(member => AppConstants.EmidsEmailRegex.test(member.email))) {
      this.emailInvalid = true;
      return;
    }

    this.spinnerService.spinnerStart();
    this.emailInvalid = false;
    this.teamService.createTeam(projectTeam).subscribe({
      next: (data: any) => {
        if (data.isSuccess) {
          this.spinnerService.spinnerTimeOut();
          this.snackbarService.openWithComponent(`Access token generated successfully for all ${projectTeam.members.length} team members.`,
            SnackbarStatus.SUCCESS);
          }
          this.router.navigate(['/project-management']);
      },
      error: () => {
        this.spinnerService.spinnerTimeOut();
        this.snackbarService.openWithComponent(`Unable to create team, please try again.`, SnackbarStatus.ERROR);
        this.router.navigate(['/project-management']);
      }
    });
  }

  handleRowDeletion(index: number): void {
    const membersArray = this.createTeamForm.get('membersArray') as FormArray;
    const actualIndex = index + (this.paginationValues.pageIndex * this.paginationValues.pageSize);
    membersArray.removeAt(actualIndex);
    if (membersArray.length === 0) {
      this.uploadedFileNames = [];
      this.fileDictionary = {};
      this.currentStep--;
    }
  }

  async uploadAttachment(event: any) {
    if (!event?.target?.files?.length) {
      return;
    }

    const fileToUpload = <File>event.target.files[0];
    const fileSize = fileToUpload.size;

    const fileExtension = fileToUpload.name.substring(fileToUpload.name.lastIndexOf('.') + 1).toLowerCase();

    if (fileExtension !== AppConstants.CSVFileExtension) {
      this.csvFileUploadError = 'Invalid file type.';
      return;
    }

    if (fileSize > this.ATTACHMENT_FILE_SIZE_LIMIT) {
      this.csvFileUploadError = 'File exceeds the size limit of 1MB.';
      return;
    }

    const errorMsg = await this.processCSVFile(fileToUpload);
    this.csvFileUploadError = errorMsg;

    if (errorMsg) {
      return;
    }

    event.target.value = null;
    this.handleFormDataOnCsvUpload();
    this.handleNext();
  }

  deleteFile(fileName: string) {
    const membersArray = this.createTeamForm.get('membersArray') as FormArray;

    for (let i = membersArray.length - 1; i >= 0; i--) {
      const control = membersArray.at(i);
      if (control['value']['source'] === EmailSource.CSV) {
        membersArray.removeAt(i);
      }
    }

    this.uploadedFileNames = this.uploadedFileNames.filter(name => name !== fileName);
    delete this.fileDictionary[fileName];
  }

  ngOnDestroy(): void {
    this.resetForm();
    this.unsubscribeSubject$.next();
    this.unsubscribeSubject$.complete();
  }

  private async processCSVFile(file: File) {
    let errorMsg = '';
    this.spinnerService.spinnerStart();

    const reader = new FileReader();

    const readAsTextPromise = new Promise<string>((resolve) => {
      reader.onload = (e: any) => {
        resolve(e.target.result);
      };
    });

    try {
      reader.readAsText(file);
      const csvData = await readAsTextPromise;

      const{ emailList, isEmailSkipped }  = this.extractEmailsFromCSV(csvData);

      if (emailList.length === 0) {
        errorMsg = 'All the Email IDs in the CSV file are in the incorrect format, please correct the data and upload again.';
      } else if (emailList.length > 0 && isEmailSkipped) {
        errorMsg = 'Some of the Email IDs in the CSV file are in the incorrect format, please correct the data and upload again.';
      } else {
        this.uploadedFileNames.push(file.name);
        this.fileDictionary[file.name] = emailList;
      }
    } catch (error) {
      errorMsg = 'The uploaded CSV file is in the wrong format. Please replace it with a correctly formatted CSV for successful data import.';
    } finally {
      this.spinnerService.spinnerTimeOut();
    }

    return errorMsg;
  }

  private extractEmailsFromCSV(csvData: string){
    const lines = csvData.split('\n');
    const emailList: string[] = [];
    let isEmailSkipped = false;
    let manuallyEnteredEmailIds = this.createTeamForm.get('membersArray')?.value?.map((item: any) => item.emailId);

    if (lines.length > 1) {
      const columnHeading = lines[0].split(',');

      for (let i = 1; i < lines.length; i++) {
        const emailAddresses = lines[i].split(',');

        for (const email of emailAddresses) {
          const trimmedEmail = email.trim();

          if (AppConstants.EmidsEmailRegex.test(trimmedEmail) && emailList.indexOf(trimmedEmail) === -1
                && manuallyEnteredEmailIds.indexOf(trimmedEmail) === -1) {
            emailList.push(trimmedEmail);
          }
          if (!isEmailSkipped && !AppConstants.EmidsEmailRegex.test(trimmedEmail)) {
            isEmailSkipped = true;
          }
        }
      }
    }

    return { emailList, isEmailSkipped };
  }

  private handleFormDataOnCsvUpload() {
    const emails = this.fileDictionary[Object.keys(this.fileDictionary)[0]];
    emails.forEach(email => {
      (this.createTeamForm.get('membersArray') as FormArray).push(
        this.fb.control({
          emailId: email,
          name: this.generateNameFromEmail(email),
          role: Role.Contributer,
          projectTeams: [],
          source: EmailSource.CSV
        })
      );
    });
  }

  private generateNameFromEmail(email: string) {
    const firstName = email.split('.', 2);
    const lastName = firstName[1].split('@');

    return (
      (firstName[0].charAt(0).toUpperCase() + firstName[0].slice(1)).replace(/\d/g, '')
      + ' ' +
      (lastName[0].charAt(0).toUpperCase() + lastName[0].slice(1)).replace(/\d/g, '')
      );
  }

  private isEmailDuplicate(email: string) {
    const manualEntries = this.createTeamForm.get('membersArray')?.value;

    let emailIds = manualEntries.map((item: any) => item.emailId);
    if (Object.keys(this.fileDictionary)?.length > 0)
      emailIds = [...emailIds, this.fileDictionary[Object.keys(this.fileDictionary)[0]]];

    return emailIds.includes(email);
  }

  handleDropdownChange($event: {value: Role, index: number}): void {
    const actualIndex = $event.index + (this.paginationValues.pageIndex * this.paginationValues.pageSize);``
    const membersArray = this.createTeamForm.get('membersArray') as FormArray;
    membersArray.value[actualIndex].role = $event.value;
  }

  onProjectTeamGridChange(event: {sort: MatSort, paginator: MatPaginator}): void {
    // if page size is increased then add new records to the grid
    if (event.paginator.pageSize > this.pageSize) {
      this.paginationValues.pageSize = event.paginator.pageSize;
      const gridData = this.createTeamForm.get('membersArray')?.value;
      this.dataSource = gridData.slice(0, event.paginator.pageSize);
      this.pageSize = event.paginator.pageSize;
    }
    // if page is changed then show the records of that page
    else {
      const gridData = this.createTeamForm.get('membersArray')?.value;
      this.paginationValues.pageIndex = event.paginator.pageIndex;
      this.dataSource = gridData.slice(event.paginator.pageIndex * event.paginator.pageSize, (event.paginator.pageIndex + 1) * event.paginator.pageSize);
    }
  }
}
