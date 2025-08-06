// Amgular
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  Renderer2,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

// Third party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { CustomDialogService } from 'src/app/shared/dialog/custom-dialog.service';
import { IDropDown } from 'src/app/shared/interface/drop-down/IDropdown';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';
import { IProjectTeam, JiraBoard } from 'src/app/shared/interface/project/project-management';
import { ActionType } from 'src/app/shared/interface/table/column-header';
import { SortDirection } from 'src/app/shared/interface/table/data-model';
import { FilterParameter } from 'src/app/shared/interface/table/filter-paramter';
import { ShortenNamePipe } from 'src/app/shared/pipes/shorten.pipe';
import { AuthService } from 'src/app/shared/services/auth/auth.service';
import { ProjectManagementService } from 'src/app/shared/services/project-management/project-management.service';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';

@Component({
  selector: 'project-team-detail',
  templateUrl: './project-team-detail.component.html',
  styleUrls: ['./project-team-detail.component.css'],
})
export class ProjectTeamDetailComponent implements OnInit, OnChanges {
  columnHeaders: any[] = [];
  loading = true;
  projectTeamData: any[] = [];
  isEditable = false;
  totalCount = 0;
  filterParameter: FilterParameter;
  pageSize = AppConstants.Pagination.pageSize;
  isClicked: boolean;
  currentCodingConvention: string;
  currentCodingConventionResponse: any;
  currentJiraBoardResponse: JiraBoard[];
  availableCodingConventions: IDropDown<DashBoarTypeEnum | string>[] = [];
  codingConventionPlaceholder: string;
  jiraBoardPlaceholder: string;
  availableServiceTypes: IDropDown<DashBoarTypeEnum>[] = [
    { label: 'Dev', value: DashBoarTypeEnum.Dev },
    { label: 'QA', value: DashBoarTypeEnum.QA },
  ];
  selectedServiceItem: IDropDown<DashBoarTypeEnum> =
    this.availableServiceTypes[0];
  isAddBarOpen = true;
  showFilterOptions = false;
  currentSelectedSideBar = '';
  availableBoards: any;
  addBoardForm: FormGroup;

  placeholder =
    'Convert Date-\n// Write a function to convert the date into dd/mm/yyyy format\n// Function should return a string\n// The format is for example 2023-07-15T10:00:00Z and the output should be 15/07/2023\n\nCamelCase for Variable and Function Names-\n// Use CamelCase for naming variables and functions\n// Start with a lowercase letter for the first word, and capitalise the first letter of each subsequent word.';

  @Input() projectInfo: IProjectTeam;
  @Output() onNavigationClick = new EventEmitter<any>();

  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private fb: FormBuilder,
    private projectManagementService: ProjectManagementService,
    private utilityService: UtilityService,
    private shortenNamePipe: ShortenNamePipe,
    private authService: AuthService,
    private spinnerService: SpinnerService,
    private snackbarService: SnackbarService,
    private customDialogService: CustomDialogService,
    private renderer: Renderer2,
    private el: ElementRef
  ) {}

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName) && propName === 'projectInfo') {
        this.columnHeaders = this.projectManagementService.getColumnHeaders(
          'project-team-detail'
        );
        this.setAvailableCodingConventions();
        this.resetFilterParameter();
        this.setFilterParamter();
        this.fetchProjectTeamData();
        this.getJiraBoard();
        this.initialiseJiraBoardForm();
        break;
      }
    }
  }

  toggleNav() {
    this.utilityService.toggleDrawer();
    this.showFilterOptions = false;
  }

  // Duplicate name check set focus on name field Highlight
  setFocusOnName(): void {
    const nameInput = this.el.nativeElement.querySelector('[formControlName="name"]');
    if (nameInput) {
      this.addBoardForm.get('name')?.setValue('');
      this.renderer.selectRootElement(nameInput).focus();
    }
  }

  addBoardDetails() {
    this.spinnerService.spinnerStart();
    this.projectManagementService
      .addJiraBoard(this.addBoardForm.value)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.isClicked = false;
            this.snackbarService.openWithComponent(
              'Jira Board added successfully',
              SnackbarStatus.SUCCESS
            );
            this.clearForm();         
          } else  {
            this.snackbarService.openWithComponent(
              response.message,
              SnackbarStatus.ERROR
            );
            this.setFocusOnName();
          }
        },
        error: (e) => {
          this.snackbarService.openWithComponent(
            e.statusText,
            SnackbarStatus.ERROR
          );
          this.spinnerService.spinnerTimeOut();
        },
        complete: () => {
          this.spinnerService.spinnerTimeOut();    
          this.getJiraBoard();      
        },
      });
  }

  initialiseJiraBoardForm() {
    this.addBoardForm = this.fb.group({
      emailId: ['', Validators.email],
      name: ['', Validators.required],
      projectDomainUri: ['', Validators.required],
      apiToken: ['', Validators.required],
      projectId: [this.projectInfo.id, Validators.required],
      projectBoardId: ['', Validators.required],
      isActive: true,
    });
  }

  clearForm() {
    this.addBoardForm.reset();
    this.addBoardForm.get('isActive')?.patchValue(true);
    this.addBoardForm.get('projectId')?.patchValue(this.projectInfo.id);
  }

  // private getJiraBoard(serviceType: DashBoarTypeEnum) {
  private getJiraBoard() {
    this.projectManagementService.getJiraBoard(this.projectInfo.id).subscribe({
      next: (response) => {
        // TODO call that side nav
        if (response) {          
          // Filtered results on bais of isActive = true
          this.currentJiraBoardResponse = response.filter((project: JiraBoard) => project.isActive);
          this.setJiraBoard();
        }
      },
      error: (e: any) => {
        console.error(e);
      },
      complete: () => {},
    });
  }

  onCodingConventionSelect(event: {
    label: string;
    value: DashBoarTypeEnum | string;
  }) {
    this.currentSelectedSideBar = 'addCodingConvention';
    if (event.value === '') {
      this.onAddNewCondingConventionClick(this.currentSelectedSideBar);
    } else {
      this.getCodingConvention(event.value as DashBoarTypeEnum);
    }
  }

  setAvailableCodingConventions() {
    this.availableCodingConventions = [];
    if (!this.isAllCodingConventionAlreayAvailable()) {
      this.availableCodingConventions.push({
        label: 'Add Convention',
        value: '',
        selectedLabel: `<div class="d-inline-flex align-items-center"><span class="badge">${this.projectInfo.codingConventions?.length}</span>  Coding Convention</div>`,
        isAction: true,
      });
    }
    this.availableCodingConventions = [
      ...this.availableCodingConventions,
      ...this.projectInfo.codingConventions!.map((x) => {
        return {
          label: `<div class="d-flex align-items-center justify-content-between"> <span>${DashBoarTypeEnum[x]} →</span> <span class="view-btn">View<span></div>`,
          value: x,
          selectedLabel: `<div class="d-inline-flex align-items-center"><span class="badge">${this.projectInfo.codingConventions?.length}</span>  Coding Convention</div>`,
        };
      }),
    ];

    this.codingConventionPlaceholder = `<div class="d-inline-flex align-items-center"><span class="badge">${this.projectInfo.codingConventions?.length}</span>  Coding Convention</div>`;
  }

  onJiraBoardSelect() {
    this.onAddNewCondingConventionClick(this.currentSelectedSideBar);
  }

  setJiraBoard() {
    this.availableBoards = [];
    this.availableBoards.push({
      label: `<div class="d-flex align-items-center justify-content-between add-board"><span>Add Board</span></div>`,
      value: '',
      selectedLabel: '',
      isAction: true,
    });

    this.currentJiraBoardResponse.forEach(
      (item: JiraBoard) => {
        this.availableBoards.push({
          label: `<div class="d-flex align-items-center justify-content-between"> <span>${item.name}</span> <span class="remove-btn">Remove<span></div>`,
          value: item,
          selectedLabel: `<div class="d-inline-flex align-items-center"><span class="badge">${this.currentJiraBoardResponse?.length}</span> Jira Board</div>`,
        });
      }
    );
    
    //default dummy data
    this.jiraBoardPlaceholder = `<div class="d-inline-flex align-items-center"><span class="badge">${this.currentJiraBoardResponse?.length}</span> Jira Board</div>`;
  
    // Add click event listeners to remove buttons
  setTimeout(() => {
    const removeButtons = document.querySelectorAll('.remove-btn');
    const addButton = document.querySelector('.add-board');
    
    addButton?.addEventListener('click', () => {
      this.handleAddBoardClick();
    });

    removeButtons.forEach((button: Element, index: number) => {
      button.addEventListener('click', () => {
        this.currentSelectedSideBar = '';
        this.handleRemoveButtonClick(this.availableBoards[index + 1].value);
      });
    });
  });
  }

  handleRemoveButtonClick(board: any) {
    this.customDialogService
          .updateConfirmationModal({
            title: 'Remove Jira Board?',
            messageWithHTML: `You are about to remove ${board.name} Jira Board. Are you sure you want to proceed?`,
            actionButtonText: 'Remove',
            closeButtonText: 'Cancel',
          })
          .afterClosed()
          .subscribe((response) => {
            if (response) {
              this.projectManagementService
                .deactivateJiraBoard(board.id)
                .subscribe({
                  next: (response: any) => {
                    this.spinnerService.spinnerStart();
                    if(response.isSuccess) {
                      const toastMessage = `${board.name} has been successfully removed.`;
                      this.handleSuccessToast(toastMessage);
                      this.getJiraBoard();
                    } else {
                      this.handleErrorToast();
                    }
                  },
                  error: (e) => {
                    console.error(e);
                    this.handleErrorToast();
                  },
                  complete: () => {
                    this.spinnerService.spinnerTimeOut();
                  },
                });
            }
          });
  }

  handleAddBoardClick() {
    this.currentSelectedSideBar = 'addBoards';  
  }

  onActionClicked(event: { type: ActionType; value: IProjectTeam }) {
    switch (event.type) {
      case ActionType.RemoveUser:
        this.customDialogService
          .updateConfirmationModal({
            title: 'Remove User?',
            messageWithHTML: `You are about to remove ${event.value.name} from this project. This will also revoke their access. <br><br> Are you sure you want to proceed?`,
            actionButtonText: 'Remove User',
            closeButtonText: 'Cancel',
          })
          .afterClosed()
          .subscribe((response) => {
            if (response) {
              this.projectManagementService
                .removeUser(this.projectInfo.id, event.value.id)
                .subscribe({
                  next: (response) => {
                    this.fetchProjectTeamData();
                    const toastMessage = `${event.value.name} has been removed from this project.`;
                    this.handleSuccessToast(toastMessage);
                  },
                  error: (e) => {
                    console.error(e);
                    this.handleErrorToast();
                  },
                  complete: () => {
                    this.spinnerService.spinnerTimeOut();
                  },
                });
            }
          });
        break;
      case ActionType.RegenrateToken:
        this.authService.regernateToken(event.value.id).subscribe({
          next: (response) => {
            this.projectInfo.accessToken = response;
            this.fetchProjectTeamData();
            const toastMessage = `Access token generated successfully for ${event.value.name}.`;
            this.handleSuccessToast(toastMessage);
          },
          error: (e) => {
            console.error(e);
            this.handleErrorToast();
          },
          complete: () => {
            this.spinnerService.spinnerTimeOut();
          },
        });
        break;
      case ActionType.RevokeAccess:
        this.customDialogService
          .updateConfirmationModal({
            title: 'Revoke Access?',
            messageWithHTML: `You are about to revoke ${event.value.name}'s access. They will no longer be able to use the plug-in.<br><br>Are you sure you want to proceed?`,
            actionButtonText: 'Revoke Access',
            closeButtonText: 'Cancel',
          })
          .afterClosed()
          .subscribe((response) => {
            if (response) {
              this.authService.revokeToken(event.value.id).subscribe({
                next: (response) => {
                  this.projectInfo.accessToken = '';
                  this.fetchProjectTeamData();
                  const toastMessage = `${event.value.name}'s access to the plugin has been revoked successfully.`;
                  this.handleSuccessToast(toastMessage);
                },
                error: (e) => {
                  console.error(e);
                  this.handleErrorToast();
                },
                complete: () => {
                  this.spinnerService.spinnerTimeOut();
                },
              });
            }
          });
        break;
    }
  }

  handleSuccessToast(message: string): void {
    this.snackbarService.openWithComponent(message, SnackbarStatus.SUCCESS);
  }

  handleErrorToast(): void {
    this.snackbarService.openWithComponent(
      'Something went wrong. Please try again.',
      SnackbarStatus.ERROR
    );
  }

  onProjectTeamGridChange(event: { sort: MatSort; paginator: MatPaginator }) {
    this.sort = event.sort;
    this.paginator = event.paginator;
    this.setFilterParamter();
    this.fetchProjectTeamData();
  }

  onCodingConventionDropdownChange(event: any) {
    this.getCodingConvention(event.value);
  }

  onUpsertConventions(isEdited: boolean) {
    if (this.isEditable) {
      this.isEditable = false;
    } else {
      this.addOrUpdateCodingConvention(
        this.selectedServiceItem.value,
        this.currentCodingConvention,
        isEdited
      );
    }
  }

  onAddTeamMember() {
    this.utilityService.toggleDrawer();
  }

  private addOrUpdateCodingConvention(
    serviceType: DashBoarTypeEnum,
    codingConvention: string,
    isEdited: boolean
  ) {
    // TODO need member id
    this.spinnerService.spinnerStart();
    this.projectManagementService
      .addOrUpdateCodingConvention(
        this.projectInfo.id,
        0,
        serviceType,
        codingConvention
      )
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            if (!this.projectInfo.codingConventions?.includes(serviceType)) {
              this.projectInfo.codingConventions?.push(serviceType);
              this.setAvailableCodingConventions();
            }
            this.currentCodingConvention = '';
            this.isClicked = false;
          }
        },
        error: (e) => {
          console.error(e);
          this.spinnerService.spinnerTimeOut();
          this.handleUpsertCodingConventionErrorToast(isEdited);
        },
        complete: () => {
          this.spinnerService.spinnerTimeOut();
          this.handleUpsertCodingConventionToast(isEdited);
        },
      });
  }

  // Success Toast
  handleUpsertCodingConventionToast(isEdited: boolean): void {
    if (!isEdited) {
      this.snackbarService.openWithComponent(
        AppConstants.CodingConventionToastMsg.successAdd,
        SnackbarStatus.SUCCESS
      );
    } else {
      this.snackbarService.openWithComponent(
        AppConstants.CodingConventionToastMsg.successUpdate,
        SnackbarStatus.SUCCESS
      );
    }
  }

  // Error Toast
  handleUpsertCodingConventionErrorToast(isEdited: boolean): void {
    if (!isEdited) {
      this.snackbarService.openWithComponent(
        AppConstants.CodingConventionToastMsg.errorAdd,
        SnackbarStatus.ERROR
      );
    } else {
      this.snackbarService.openWithComponent(
        AppConstants.CodingConventionToastMsg.errorUpdate,
        SnackbarStatus.ERROR
      );
    }
  }

  closeSideNav() {
    this.currentSelectedSideBar = '';
    if (!this.isEditable && this.currentSelectedSideBar === 'addCodingConvention') {
      this.isEditable = true;
      this.currentCodingConvention =
        this.currentCodingConventionResponse.codingConvention;
    } else {
      this.currentCodingConvention = '';
      this.isClicked = false;
    }
  }

  onContentChange(value: string) {
    this.currentCodingConvention = value;
  }

  onAddNewCondingConventionClick(val: string) {
    this.currentSelectedSideBar = val;
    this.isClicked = false;
    if (this.currentSelectedSideBar === 'addCodingConvention') {
      this.currentCodingConvention = '';
      this.isClicked = true;
      this.selectedServiceItem = this.getRemainingServiceType()[0];
      this.isAddBarOpen = true;
    } else if (this.currentSelectedSideBar === 'addBoards') {
      this.isClicked = true;
    } else {
      return;
    }
  }

  getRemainingServiceType() {
    return this.availableServiceTypes.filter(
      (x) => !this.projectInfo.codingConventions?.includes(x.value)
    );
  }

  private getCodingConvention(serviceType: DashBoarTypeEnum) {
    this.spinnerService.spinnerStart();
    this.projectManagementService
      .getCodingConvention(this.projectInfo.id, serviceType)
      .subscribe({
        next: (response) => {
          // TODO call that side nav
          if (response.isSuccess) {
            this.currentCodingConventionResponse = response.data;
            this.currentCodingConvention = response.data.codingConvention;
            this.isEditable = true;
            this.isClicked = false;
            this.isClicked = true;
            this.selectedServiceItem = this.availableServiceTypes.find(
              (x) => x.value === serviceType
            )!;
            this.isAddBarOpen = false;
          }
        },
        error: (e: any) => {
          console.error(e);
        },
        complete: () => {
          this.spinnerService.spinnerTimeOut();
        },
      });
  }

  fetchProjectTeamData() {
    this.loading = true;
    this.projectTeamData = [];
    this.projectManagementService
      .getProjectTeamDetails(this.projectInfo.id, this.filterParameter)
      .subscribe({
        next: (response) => {
          this.totalCount = response.totalCount;
          this.projectTeamData = response.data.map((x) => {
            let memberName = '';
            if (x.name) {
              let alias = '';
              if (
                this.utilityService.isEmptyOrUndefined(x.memberProfileImageUrl)
              ) {
              } else {
                alias = `<img src= "${x.memberProfileImageUrl}" alt="${x.name}" />`;
              }
              alias = this.shortenNamePipe.transform(x.name) + '';
              memberName =
                `<div class="d-inline-flex align-items-center ${
                  !x.isValidToken ? 'disable-row' : ''
                }">` +
                alias +
                `<span class="mx-2 hyperlink-text redirect-link">${x.name}</span></div>`;
            }

            const actions = [];
            let htmlEmail = x.email;
            let htmlTokenAccess = '';
            const tempToken = x.accessToken;
            if (x.isValidToken) {
              htmlTokenAccess = `<a class="break-all-word default-label" id="${x.id}-token">${x.accessToken}</a>`;
              actions.push(ActionType.RevokeAccess, ActionType.RemoveUser);
            } else {
              htmlEmail = `<div class="disable-row">${x.email}</div>`;
              htmlTokenAccess =
                '<div class="token-failed"><img src="./../../../../assets/icons/alert.svg" height="14" width="14"><span>Token Generation Failed</span></div>';
              actions.push(ActionType.RegenrateToken, ActionType.RemoveUser);
            }
            return {
              ...x,
              htmlEmail,
              htmlTokenAccess,
              memberName,
              accessTokenCopyText: x.isValidToken ? tempToken : null,
              actions: actions,
              isCopied: false,
            };
          });
        },
        error: (e) => {
          console.error(e);
        },
        complete: () => {
          this.loading = false;
        },
      });
  }

  private setFilterParamter() {
    if (!this.utilityService.isNullOrUndefined(this.sort)) {
      this.filterParameter.sortField = this.sort.active ?? 'name';
      this.filterParameter.sortOrder =
        this.sort.direction === 'asc' || this.sort.direction === ''
          ? SortDirection.Ascending
          : SortDirection.Descending;
    }
    this.filterParameter.pageNumber = this.paginator
      ? this.paginator.pageIndex + 1
      : 1;
    this.filterParameter.pageSize = this.paginator
      ? this.paginator.pageSize
      : AppConstants.Pagination.pageSize;
  }

  private resetFilterParameter() {
    let sortField = 'name';
    this.pageSize = AppConstants.Pagination.pageSize;
    this.filterParameter = {
      sortField: sortField,
      sortOrder: SortDirection.Ascending,
      pageNumber: 1,
      pageSize: AppConstants.Pagination.pageSize,
    };
  }

  private isAllCodingConventionAlreayAvailable() {
    const codingConventions = this.projectInfo.codingConventions!;
    const str1 = codingConventions.sort().join('');
    const str2 = this.utilityService
      .getEnumValues(DashBoarTypeEnum)
      .filter((x) => x !== DashBoarTypeEnum.Product)
      .join('');
    return str1 === str2;
  }
}
