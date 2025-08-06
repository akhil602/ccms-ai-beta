// Angular
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { OnInit, Component, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

// Third party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { Observable, Subject, Subscription, debounceTime } from 'rxjs';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { IDropDown } from 'src/app/shared/interface/drop-down/IDropdown';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { PromptsTab } from 'src/app/shared/interface/enums/enums';
import { IPrompt } from 'src/app/shared/interface/prompt/prompt';
import { SortDirection } from 'src/app/shared/interface/table/data-model';
import { FilterParameter } from 'src/app/shared/interface/table/filter-paramter';
import { ShortenNamePipe } from 'src/app/shared/pipes/shorten.pipe';
import { ApiClientService } from 'src/app/shared/services/api/api-client.service';
import { DashboardService } from 'src/app/shared/services/dashboard/dashboard.service';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { CategoryAndFrameworkDetails } from './../../shared/types/category-and-framework-details';
import { SearchService } from './../../shared/services/search/search.service';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';

@Component({
  selector: 'prompt-management',
  templateUrl: './prompt-management.component.html',
  styleUrls: ['./prompt-management.component.css'],
})
export class PromptManagementComponent implements OnInit, OnDestroy {
  promptData: any[] = [];
  pageSize = 5;
  totalCount = 0;
  totalPromptUsageCount: string | null;
  filterParameter: FilterParameter;
  dashBoardType = DashBoarTypeEnum;
  selectedServiceType: any = DashBoarTypeEnum.Dev;
  availableTabs = ['All', 'Flagged', 'Used', 'New Submissions'];
  selectedTabIndex = PromptsTab.All;
  sortField = '';
  sortDirection: 'desc' | 'asc' = 'desc';
  columnHeaders: any[] = [];
  tab = this.availableTabs[0];
  cellRowClickEventSubscription: Subscription;
  serviceType: DashBoarTypeEnum;
  loading = true;
  currentSelectedPrompt: any;
  toggled = false;
  isRejectMode = false;
  isReadOnlyMode = true;
  isEditMode = false;
  isNewSubmissionsActiveTab = false;
  promptDetailForm: FormGroup;
  selectedCategoryOption: IDropDown<number>;
  selectedFrameworkOption: IDropDown<number>;
  frameworkDropdownItems: IDropDown<number>[] = [];
  categoryDropdownItems: IDropDown<number>[] = [];
  suggestionList = false;
  tagList: string[];
  currentTagValue = '';
  searchQuerySubject: Subject<string> = new Subject();
  delay = AppConstants.DEBOUNCE_TIME;
  isTooltipActive = false;
  isPromptAutoApproveVisible = true;
  activeDrawer = 'submit prompt';

  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private _liveAnnouncer: LiveAnnouncer,
    private promptService: PromptService,
    private utilityService: UtilityService,
    private shortenNamePipe: ShortenNamePipe,
    private spinnerService: SpinnerService,
    private snackbarService: SnackbarService,
    private apiClientService: ApiClientService,
    private _fb: FormBuilder,
    private _dashboardService: DashboardService,
    private searchService: SearchService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.setupSearchTagObservable();
    if (this.utilityService.isNullOrUndefined(this.promptService.serviceType)) {
      this.selectedServiceType = DashBoarTypeEnum.Dev;
    } else {
      this.selectedServiceType = this.promptService.serviceType;
    }
    if (!this.utilityService.isEmptyOrUndefined(this.promptService.tabName)) {
      this.selectedTabIndex = this.availableTabs.findIndex(
        (x) => x === this.promptService.tabName
      );
      this.tab = this.promptService.tabName;
    }
    this.tabClick(this.tab);
    this.bindEvent();
    this.CategoryAndFrameworkList();
  }


  ngOnDestroy(): void {
    this.cellRowClickEventSubscription.unsubscribe();
    // Reset the click event
    this.promptService.cellRowClickEvent.next({ type: '', value: '' });
  }

  getDashBoarTypeEnumIterator() {
    return Object.values(DashBoarTypeEnum).filter((x) => {
      if (isNaN(Number(x))) {
        const value: any = DashBoarTypeEnum[x as any];
        if (
          value === DashBoarTypeEnum.Dev ||
          value === DashBoarTypeEnum.Product ||
          value === DashBoarTypeEnum.QA
        ) {
          return true;
        }
        return false;
      }
      return false;
    });
  }

  onPromptGridChange(event: { sort: MatSort; paginator: MatPaginator }) {
    this.sort = event.sort;
    this.paginator = event.paginator;
    this.setFilterParamter();
    this.fetchPromptData();
  }

  CategoryAndFrameworkList() {
    this.searchService
      .getCategoryAndFrameworkList(this.selectedServiceType)
      .subscribe((result: CategoryAndFrameworkDetails) => {
        this.categoryDropdownItems = result.categories.map((category) => ({
          label: category.name,
          value: category.id,
        }));
        this.frameworkDropdownItems = result.frameworks.map((framework) => ({
          label: framework.name,
          value: framework.id,
        }));
      });
  }

  /** Announce the change in sort state for assistive technology. */
  announceSortChange(sortState: Sort) {
    if (sortState.direction) {
      this._liveAnnouncer.announce(`Sorted ${sortState.direction}ending`);
    } else {
      this._liveAnnouncer.announce('Sorting cleared');
    }
  }

  tabClick(event: string) {
    this.tab = event;
    this.selectedTabIndex = this.availableTabs.findIndex((x) => x === this.tab);
    this.resetFilterParameter();
    this.fetchPromptData();
  }

  updateBuildType(type: any) {
    this.selectedServiceType = DashBoarTypeEnum[type];
    this.promptService.serviceType = this.selectedServiceType;
    this._dashboardService.serviceType = this.selectedServiceType;
    this._dashboardService.isDashBoardSelectionChange.next(
      this.selectedServiceType
    );
    this.resetFilterParameter();
    this.fetchPromptData();
    this.CategoryAndFrameworkList();
  }

  closeSideNav() {
    this.toggled = false;
    this.isReadOnlyMode = true;
    this.currentSelectedPrompt = '';
  }

  closeRejectNav() {
    this.goBackToDetails();
    this.promptDetailForm.reset();
  }

  goBackToDetails() {
    this.isReadOnlyMode = true;
    this.isEditMode = false;
    this.isRejectMode = false;
  }

  acceptPrompt(promptId: number) {
    this.spinnerService.spinnerStart();
    this.promptService.acceptPrompt(promptId).subscribe({
      next: () => {
        this.toggled = false;
        this.snackbarService.openWithComponent(
          'Prompt submitted by ' +
          this.currentSelectedPrompt.createdBy +
          ' has been added to the library. An email has been sent to the contributor, notifying them of your action.', SnackbarStatus.SUCCESS
        );
        this.fetchPromptData();
        this.spinnerService.spinnerTimeOut();
      },
      error: (e) => {
        console.error(e);
        this.spinnerService.spinnerTimeOut();
      },
    });
  }

  modifyAndAcceptPrompt() {
    this.isReadOnlyMode = false;
    this.isRejectMode = false;
    this.isEditMode = true;
    this.setFormData();
    this.promptDetailForm.removeControl('rejectionReason');
  }

  updatePrompt() {
    this.spinnerService.spinnerStart();
    this.promptService
      .updatePrompt(this.currentSelectedPrompt.id, this.promptDetailForm.value)
      .subscribe({
        next: (response: APIResponse) => {
          if (response.isSuccess) {
            this.toggled = false;
            this.snackbarService.openWithComponent(
              `Prompt submitted by ${this.currentSelectedPrompt?.createdBy} has been added to the library.
              An email has been sent to the contributor, notifying them of your action.`,
              SnackbarStatus.SUCCESS
            );
          } else {
            this.snackbarService.openWithComponent(
              response.message,
              SnackbarStatus.ERROR
            );
          }
        },
        error: (e) => {
          this.snackbarService.openWithComponent(
            e.statusText,
            SnackbarStatus.ERROR
          );
        },
        complete: () => {
          this.spinnerService.spinnerTimeOut();
          this.isReadOnlyMode = true;
          this.fetchPromptData();
        },
      });
  }

  setupSearchTagObservable() {
    this.searchQuerySubject
      .pipe(
        debounceTime(this.delay)
      )
      .subscribe((searchQuery) => {
        this.spinnerService.spinnerStart();
        this.searchService.getTagsByName(searchQuery.trim()).subscribe({
          next: (data: APIResponse) => {
            if (data.isSuccess) {
              this.tagList = data.data as string[];
            } else {
              this.tagList = [];
            }
          },
          error: (e) => {
            console.error(e);
          },
          complete: () => {
            this.spinnerService.spinnerTimeOut();
          },
        });
      });
  }

  showRejection() {
    this.initializeForm();
    this.isReadOnlyMode = false;
    this.isEditMode = false;
    this.isRejectMode = true;
  }

  rejectPrompt(promptId: number) {
    const reason = this.promptDetailForm.controls['rejectionReason'].value;
    this.spinnerService.spinnerStart();
    this.promptService.rejectPrompt(promptId, reason).subscribe({
      next: () => {
        this.toggled = false;
        this.snackbarService.openWithComponent(
          'Prompt submitted by ' +
          this.currentSelectedPrompt.createdBy +
          ' has been rejected. An email has been sent to the contributor, notifying them of your action.', SnackbarStatus.SUCCESS
        );
        this.fetchPromptData();
        this.spinnerService.spinnerTimeOut();
        this.promptDetailForm.reset();
        this.isReadOnlyMode = true;
        this.isEditMode = false;
        this.isRejectMode = false;
      },
      error: (e) => {
        console.error(e);
        this.spinnerService.spinnerTimeOut();
      },
    });
  }

  private bindEvent() {
    this.cellRowClickEventSubscription =
      this.promptService.cellRowClickEvent.subscribe((result) => {
        if (result.type !== '' || result.value !== '') {
          // New Submissions view remains in this component, for the rest we have a seperate details component
          this.isNewSubmissionsActiveTab =
            this.selectedTabIndex === PromptsTab.NewSubmissions;
          if (this.isNewSubmissionsActiveTab) {
            this.getPromptDetails(result.value.promptId);
          }
        }
      });
  }

  private getPromptDetails(promptId: number) {
    this.spinnerService.spinnerStart();
    this.promptService.getPromptDetails(promptId).subscribe({
      next: (response) => {
        this.toggled = true;
        response.content = `${response.content}`.replace(/\n/g, '<br>');
        this.currentSelectedPrompt = response;
        this.spinnerService.spinnerTimeOut();
      },
      error: (e) => {
        console.error(e);
        this.spinnerService.spinnerTimeOut();
      },
    });
  }

  private setFormData() {
    this.promptDetailForm.controls['name'].patchValue(
      this.currentSelectedPrompt?.name
    );
    this.promptDetailForm.controls['content'].patchValue(
      this.currentSelectedPrompt?.content
    );
    this.promptDetailForm.controls['description'].patchValue(
      this.currentSelectedPrompt?.description
    );
    this.promptDetailForm.controls['score'].patchValue(
      this.currentSelectedPrompt?.score
    );
    this.promptDetailForm.controls['scoreReason'].patchValue(
      this.currentSelectedPrompt?.scoreReason
    );
    this.promptDetailForm.controls['categoryId'].patchValue(
      this.currentSelectedPrompt?.category.id
    );
    this.promptDetailForm.controls['frameworkId'].patchValue(
      this.currentSelectedPrompt?.framework.id
    );
    this.promptDetailForm.controls['attachments'].patchValue(
      this.currentSelectedPrompt?.attachments
    );
    this.promptDetailForm.controls['serviceType'].patchValue(
      this.selectedServiceType
    );
    this.promptDetailForm.controls['domain'].patchValue(
      this.currentSelectedPrompt?.promptDomain.name
    );

    let tagsArr: string[] = [];
    this.currentSelectedPrompt?.promptTags.forEach(
      (tag: { id: number; name: string }) => {
        tagsArr.push(tag.name);
      }
    );

    this.promptDetailForm.controls['tags'].patchValue(tagsArr);
    this.selectedCategoryOption = this.categoryDropdownItems.find(
      (x) => x.value === this.currentSelectedPrompt?.category.id
    ) as IDropDown<number>;
    this.selectedFrameworkOption = this.frameworkDropdownItems.find(
      (x) => x.value === this.currentSelectedPrompt?.framework.id
    ) as IDropDown<number>;
  }

  private fetchPromptData() {
    this.columnHeaders = this.promptService.getColumnHeaders(this.tab);
    this.loading = true;
    let apiCall: Observable<{ data: IPrompt[]; totalCount: number }>;
    this.promptData = [];

    switch (this.tab) {
      case 'All':
        apiCall = this.promptService.getAllPrompts(
          this.selectedServiceType,
          this.filterParameter
        );
        break;
      case 'Flagged':
        apiCall = this.promptService.getFlaggedPrompts(
          this.selectedServiceType,
          this.filterParameter
        );
        break;
      case 'New Submissions':
        apiCall = this.promptService.getNewSubmissionPrompts(
          this.selectedServiceType,
          this.filterParameter
        );
        break;
      default:
        apiCall = this.promptService.getUsedPrompts(
          this.selectedServiceType,
          this.filterParameter
        );
        this.apiClientService.promptsUsage(this.selectedServiceType).subscribe({
          next: (count) => {
            this.totalPromptUsageCount = count;
          },
          error: (e) => {
            console.log(e);
          },
        });
        break;
    }

    apiCall.subscribe({
      next: (response) => {
        this.totalCount = response.totalCount;
        this.promptData = response.data.map((x) => {
          if (x.memberName) {
            let alias = '';
            if (
              this.utilityService.isEmptyOrUndefined(x.memberProfileImageUrl)
            ) {
              alias = this.shortenNamePipe.transform(x.memberName) + '';
            } else {
              alias = `<img src= "${x.memberProfileImageUrl}" alt="${x.memberName}" />`;
            }
            x.memberName =
              '<div class="d-inline-flex align-items-center">' +
              alias +
              `<span class="mx-2 redirect-link">${x.memberName}</span></div>`;
          }

          x.promptTitle =
            `<span class="hyperlink-text redirect-link">${x.promptTitle}</span>` +
            (x.promptFlaggedCount > 0
              ? `<img src="./../../../assets/icons/flag-red.svg" alt="flag" height="14" width="14" class="ms-1"></i>`
              : '');
          return x;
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
      this.setSortField();
      this.filterParameter.sortField = this.sort.active ?? this.sortField;
      this.filterParameter.sortOrder =
        this.sort.direction === 'desc' || this.sort.direction === ''
          ? SortDirection.Descending
          : SortDirection.Ascending;
      this.sortField = this.filterParameter.sortField;
      this.sortDirection =
        this.filterParameter.sortOrder === SortDirection.Descending
          ? 'desc'
          : 'asc';
    }
    this.filterParameter.pageNumber = this.paginator
      ? this.paginator.pageIndex + 1
      : 1;
    this.filterParameter.pageSize = this.paginator
      ? this.paginator.pageSize
      : AppConstants.Pagination.pageSize;
  }

  private resetFilterParameter() {
    this.setSortField();
    this.sortDirection = 'desc';
    this.pageSize = AppConstants.Pagination.pageSize;
    this.filterParameter = {
      sortField: this.sortField,
      sortOrder: SortDirection.Descending,
      pageNumber: 1,
      pageSize: this.pageSize,
    };
  }

  private setSortField() {
    switch (this.tab) {
      case 'Used':
        this.sortField = 'promptUsageCount';
        break;
      case 'Flagged':
      case 'New Submissions':
      case 'All':
      default:
        this.sortField = 'promptActionDate';
        break;
    }
  }

  private initializeForm() {
    this.promptDetailForm = this._fb.group({
      rejectionReason: ['', Validators.required],
      name: ['', Validators.required],
      content: ['', Validators.required],
      description: [''],
      score: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      categoryId: [0, Validators.required],
      frameworkId: [0, Validators.required],
      serviceType: [0, Validators.required],
      tags: [[], Validators.required],
      attachments: [[]],
      scoreReason: [''],
      domain: ['']
    });
  }

  checkFormValidityForModifyAcceptPrompt() {
    const isFormInvalid = (this.promptDetailForm.invalid || this.promptDetailForm.controls['tags'].value.length <= 0
      || this.promptDetailForm.controls['categoryId'].value <= 0 || this.promptDetailForm.controls['frameworkId'].value <= 0)
    return isFormInvalid;
  }

  removeTag(index: number) {
    const gettaglist = this.promptDetailForm.value.tags;
    gettaglist.splice(index, 1);
  }

  onEnter(event: any) {
    this.currentTagValue = event.target.value;
    if (event.target.value.length >= 2) {
      this.suggestionList = true;
      this.searchQuerySubject.next(this.currentTagValue.toLocaleLowerCase());
      // validating event and Enter button pressed
      if (event.keyCode === 13) {
        this.createTag(this.currentTagValue);
      }
    }
  }

  createTag(val: string) {
    const prevTagValue = this.promptDetailForm.controls['tags'].value;

    if (!prevTagValue.some((x: string) => x === val)) {
      this.promptDetailForm.controls['tags'].patchValue([...prevTagValue, val]);
      (document.getElementById('currentTagsInput') as HTMLInputElement).value = '';
    } else {
      this.snackbarService.openWithComponent(
        `Tag Already Exists`,
        SnackbarStatus.ERROR
      );
    }
    this.suggestionList = false;
  }

  toggleDrawer(): void {
    this.utilityService.toggleDrawer();
  }

  closeDrawer() {
    this.activeDrawer = 'submit prompt';
  }

  reloadData() {
    this.fetchPromptData();
  }
}
