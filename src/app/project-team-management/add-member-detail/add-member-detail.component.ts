// Core
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Third Party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { Role } from 'src/app/shared/interface/enums/role.enum';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { TeamService } from 'src/app/shared/services/team/team.service';
import { ProjectTeam } from 'src/app/shared/interface/team/project-team';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';

interface FileDictionary {
  [fileName: string]: string[];
}

enum EmailSource {
  Manual,
  CSV
}

@Component({
  selector: 'add-member-detail',
  templateUrl: './add-member-detail.component.html',
  styleUrls: ['./add-member-detail.component.css']
})
export class AddMemberDetailComponent implements OnInit {
  @Input() existingTeamsData: any;
  @Input() projectName: string;
  @Output() refreshTeamMember = new EventEmitter<void>();

  errorStates = {
    invalidEmail: false,
    duplicateEmail: false
  };
  createTeamForm: FormGroup;
  fileDictionary: FileDictionary = {};
  emailSource = EmailSource;
  csvFileUploadError = '';
  ATTACHMENT_FILE_SIZE_LIMIT = 1048576; // bytes
  dataSource = [];
  totalRecords = 0;
  pageSize = AppConstants.Pagination.pageSize;
  uploadedFileNames: string[] = [];
  columnHeaders = this.teamService.columnHeaders;
  dropdownItems: {id: number, name: string}[] = [];
  createTeamDefaultRoleId: number | undefined;
  isActionButtonClicked = false;
  paginationValues = { pageIndex: 0, pageSize: this.pageSize };
  unsubscribeSubject$ = new Subject<void>();
  emptyStateTitle = 'No Team Member Added Yet';
  emtptyStateDescription = 'Once added, assign them roles and click on Submit';
  isValidDomain = true;
  emailArray: string[] = [];

  constructor(
      private teamService: TeamService,
      private fb: FormBuilder,
      private spinnerService: SpinnerService,
      private snackbarService: SnackbarService,
      private utilityService: UtilityService,
    ) {
      this.createTeamForm = this.fb.group({
        member: [''],
        membersArray: this.fb.array([], Validators.required),
      });
  }

  ngOnInit(): void {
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

  handleRowDeletion(index: number): void {
    const membersArray = this.createTeamForm.get('membersArray') as FormArray;
    const actualIndex = index + (this.paginationValues.pageIndex * this.paginationValues.pageSize);
    membersArray.removeAt(actualIndex);
    if (membersArray.length === 0) {
      this.uploadedFileNames = [];
      this.fileDictionary = {};
    }
  }

  handleDropdownChange($event: {value: Role, index: number}): void {
    const actualIndex = $event.index + (this.paginationValues.pageIndex * this.paginationValues.pageSize);
    const membersArray = this.createTeamForm.get('membersArray') as FormArray;
    membersArray.value[actualIndex].role = $event.value;
  }

  onProjectTeamGridChange(event: {sort: MatSort, paginator: MatPaginator}): void {
    // if page size is increased then add new records to the grid
    if (event.paginator.pageSize > this.pageSize) {
      this.paginationValues.pageSize = event.paginator.pageSize;
      const gridData = this.createTeamForm.get('membersArray')?.value;
      this.dataSource = gridData.slice(0, event.paginator.pageSize);
    }
    // if page is changed then show the records of that page
    else {
      const gridData = this.createTeamForm.get('membersArray')?.value;
      this.paginationValues.pageIndex = event.paginator.pageIndex;
      this.dataSource = gridData.slice(event.paginator.pageIndex * event.paginator.pageSize, (event.paginator.pageIndex + 1) * event.paginator.pageSize);
    }
  }

  handleEnterKeypress(event: any, str: any): void {
    let addMembersDiv = document.getElementById('add-team-members');
    let inputValue = str.replace(/[,]+/g, "").trim();
    if(inputValue !== ''){
      this.isValidDomain = AppConstants.EmidsEmailRegex.test(inputValue);
    }
    if(!this.isValidDomain) {
      return;
    } else {
      addMembersDiv?.classList.remove('disable-btn');
    }
    const emailControl = this.createTeamForm.get('member');
    this.errorStates.invalidEmail = !this.isValidDomain;
    this.errorStates.duplicateEmail = false;

    if (emailControl?.invalid) {
      return;
    }

    if(event.keyCode === 32 || event.keyCode === 188) {
      if (inputValue === '') {
        return;
      }
      if(this.isEmailDuplicate(inputValue) || this.checkUserAlreadyAddedToTeam(inputValue) || this.emailArray.indexOf(inputValue) > -1) {
        this.errorStates.duplicateEmail = true;
        return;
      }
      this.emailArray.push(inputValue);
      this.createTeamForm.get('member')?.patchValue('');
    }

    // Operation will be perfromed if user has pressed space and comma
    if(event.type == 'click') {
      if(this.isEmailDuplicate(inputValue) || this.checkUserAlreadyAddedToTeam(inputValue) || this.emailArray.indexOf(inputValue) > -1) {
        this.errorStates.duplicateEmail = true;
        return;
      }

        this.emailArray.map((emailId)=> {
          (this.createTeamForm.get('membersArray') as FormArray).push(
            this.fb.control({
              emailId: emailId,
              name: this.generateNameFromEmail(emailId),
              role: this.createTeamDefaultRoleId,
              projectTeams: [],
              source: EmailSource.Manual
            })
          )
        })
      const email = inputValue;
      this.resetProjectDetails();
      this.updateExistingMembersProjectInfo();
      this.emailArray = [];
      addMembersDiv?.classList.add('disable-btn');
    }
  }

  removeEmail(index: number) {
    let addMembersDiv = document.getElementById('add-team-members');
    this.emailArray.splice(index, 1);
    if(this.emailArray.length < 1){
      addMembersDiv?.classList.add('disable-btn');
    }
  }
  resetProjectDetails(): void {
    const membersArray = (this.createTeamForm.get('membersArray') as FormArray).value;
    membersArray.forEach((item: any) => {
      item.projectTeams = [];
    });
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
    this.updateExistingMembersProjectInfo();
  }

    updateExistingMembersProjectInfo(): void {
    this.spinnerService.spinnerStart();
    this.teamService.fetchProjectDetails(this.createTeamForm.get('membersArray')?.value.map((item: any) => item.emailId)).pipe(takeUntil(this.unsubscribeSubject$)).subscribe({
      next: (data) => {
        const membersArray = (this.createTeamForm.get('membersArray') as FormArray).value;
        data.forEach((item) => {
          const index = membersArray.findIndex((member: any) => member.emailId === item.emailId);
          membersArray[index].projectTeams = [...membersArray[index].projectTeams, ...item.projectDetails.map((item)=> item.name)];
        });
        this.dataSource = this.createTeamForm.get('membersArray')?.value;
        this.totalRecords = this.dataSource.length;
        this.dataSource = this.dataSource.slice(0, this.pageSize);
      },
      error: (e) => {
        console.error(e);
      },
      complete: () => {
        this.spinnerService.spinnerTimeOut();
      }
    });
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
                && manuallyEnteredEmailIds.indexOf(trimmedEmail) === -1 && this.checkUserAlreadyAddedToTeam(trimmedEmail) === false) {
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

  private generateNameFromEmail(email: string) {
    const firstName = email.split('.', 2);
    const lastName = firstName[1].split('@');

    return (
      (firstName[0].charAt(0).toUpperCase() + firstName[0].slice(1)).replace(/\d/g, '')
      + ' ' +
      (lastName[0].charAt(0).toUpperCase() + lastName[0].slice(1)).replace(/\d/g, '')
      );
  }

  private checkUserAlreadyAddedToTeam(email: string) {
    return this.existingTeamsData.some((item: any) => item.email === email);
  }

  private isEmailDuplicate(email: string) {
    const manualEntries = this.createTeamForm.get('membersArray')?.value;

    let emailIds = manualEntries.map((item: any) => item.emailId);
    if (Object.keys(this.fileDictionary)?.length > 0)
      emailIds = [...emailIds, this.fileDictionary[Object.keys(this.fileDictionary)[0]]];

    return emailIds.includes(email);
  }

  submit(): void {
    this.spinnerService.spinnerStart();
    this.isActionButtonClicked = true;
    const projectTeam: ProjectTeam = {
      projectTeamName: this.projectName,
      members: this.createTeamForm.value.membersArray.map((item: any) => {
        return {
          email: item.emailId,
          name: item.name,
          roleId: item.role,
        };
      })
    };

    this.teamService.addTeamMembers(projectTeam).subscribe({
      next: () => {
        this.snackbarService.openWithComponent(`Access token generated successfully for all ${projectTeam.members.length} team members.`, SnackbarStatus.SUCCESS);
        this.refreshTeamMember.emit();
        this.resetData();
        this.toggleDrawer();
      },
      error: (e) => {
        this.spinnerService.spinnerTimeOut();
        console.error(e);
      },
      complete: () => {
        this.spinnerService.spinnerTimeOut();
      }
    });
  }

  toggleDrawer(): void {
    this.utilityService.toggleDrawer();
  }

  resetForm(): void {
    this.createTeamForm.reset();
    (this.createTeamForm.get('membersArray') as FormArray).clear();
  }

  resetData(): void {
    this.resetForm();
    this.fileDictionary = {};
    this.uploadedFileNames = [];
    this.dataSource = [];
    this.errorStates.duplicateEmail = false;
    this.unsubscribeSubject$.next();
    this.unsubscribeSubject$.complete();
  }

}
