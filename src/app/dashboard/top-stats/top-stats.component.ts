// Angular
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, FormControl } from '@angular/forms';

// Third party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Observable, of, debounceTime } from 'rxjs';
import * as moment from 'moment';

// Local
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { PagedResult } from 'src/app/core/classes/paged-result';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { IDashboardRange } from 'src/app/shared/interface/dashboard/IDashBoard';
import { IServiceRequestParams } from 'src/app/shared/interface/dashboard/ServiceMetricParams';
import { Illustration } from 'src/app/shared/interface/enums/Illustration.enum';
import {
  TopStatsTypeEnum, DashBoarTypeEnum, PromptMetricTypeEnum,
  TopTeamsMetricTypeEnum, ContributorMetricTypeEnum
} from 'src/app/shared/interface/enums/dashboard.enum';
import { SortDirection } from 'src/app/shared/interface/table/data-model';
import { FilterParameter } from 'src/app/shared/interface/table/filter-paramter';
import { TopRecords } from 'src/app/shared/interface/top-stats/top-stats';
import { ShortenNamePipe } from 'src/app/shared/pipes/shorten.pipe';
import { ApiClientService } from 'src/app/shared/services/api/api-client.service';
import { DashboardService } from 'src/app/shared/services/dashboard/dashboard.service';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { IDropDown } from 'src/app/shared/interface/drop-down/IDropdown';

const CUSTOM_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: 'YYYY-MM-D'
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMMM Y',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM Y'
  }
};

@Component({
  selector: 'top-stats',
  templateUrl: './top-stats.component.html',
  styleUrls: ['./top-stats.component.css'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: CUSTOM_DATE_FORMATS },
    { provide: DateAdapter, useClass: MomentDateAdapter }
  ]
})

export class TopStatsComponent implements OnInit, AfterViewInit {

  topStatsType: TopStatsTypeEnum;
  header = '';
  topStatData: any[] = [];
  pageSize: number;
  totalCount = 0;
  filterParameter: FilterParameter;
  sort: MatSort;
  sortField = '';
  sortDirection: 'desc' | 'asc' = 'desc';
  paginator: MatPaginator;
  columnHeaders: any[] = [];
  loading: boolean;
  topRecordsDropDownValues: TopRecords[];
  sortByFilterDropDownValues: any[];
  selectedCountValue: any;
  selectedMetricValue: any;
  emptyStateTitle = 'No New submissions, Yet';
  emtptyStateDescription = 'Once your team begins using the extension, you\'ll find the relevant data here.';
  illustrationType = Illustration.NoRecordsSuccessfullResponse;
  dropdownItems: IDropDown<DashBoarTypeEnum>[] = []
  selectedItem: IDropDown<DashBoarTypeEnum>
  dateRange = new FormGroup({
    start: new FormControl(moment(this.dashboardService.dateRange.startDate, "YYYY-MM-D").toDate()),
    end: new FormControl(moment(this.dashboardService.dateRange.endDate, "YYYY-MM-D").toDate())
  });
  selectedDateRange: IDashboardRange;
  isException = false;
  totalCost: string;
  activeDrawer = 'submit prompt';
  isPromptAutoApproveVisible = true;
  showSubmitPromptButton = false;

  constructor(
    private dashboardService: DashboardService,
    private router: Router,
    private utilityService: UtilityService,
    private shortenNamePipe: ShortenNamePipe,
    private apiClientService: ApiClientService,
    private promptService: PromptService) { }

  ngOnInit(): void {
    if (this.utilityService.isNullOrUndefined(this.dashboardService.topStatsType)) {
      this.topStatsType = TopStatsTypeEnum.TopContributors;
    } else {
      this.topStatsType = this.dashboardService.topStatsType;
    }
    this.dropdownItems = this.dashboardService.getServiceTypeFilterOptions(this.topStatsType);
    if (this.utilityService.isNullOrUndefined(this.promptService.serviceType)) {
      this.selectedItem = this.dropdownItems.find(x => x.value === DashBoarTypeEnum.Dev)!;
    } else {
      this.selectedItem = this.dropdownItems.find(x => x.value === this.promptService.serviceType)!;
    }
    this.topRecordsDropDownValues = this.dashboardService.topRecordsDropDownValues;
    this.selectedCountValue = this.topRecordsDropDownValues.find(x => x.value === 20)?.value;
    this.columnHeaders = this.dashboardService.getColumnHeaders(this.topStatsType);
    this.selectedDateRange = {
      startDate: moment(this.dateRange.value.start).toString(),
      endDate: moment(this.dateRange.value.end).toString()
    };
    this.bindData();
    this.resetFilterParameter();
    this.setFilterParamter();
    this.fetchPromptData();
  }

  ngAfterViewInit() {
    this.dateRange.valueChanges.pipe(
      debounceTime(200)
    ).subscribe((event: any) => {
      if (event.start && event.end) {
        this.selectedDateRange.startDate = moment(this.dateRange.value.start).toString();
        this.selectedDateRange.endDate = moment(this.dateRange.value.end).toString();
        this.fetchPromptData();
      }
    });
  }

  onTopStatGridChange(event: { sort: MatSort, paginator: MatPaginator }) {
    this.sort = event.sort;
    this.paginator = event.paginator;
    const sortDirection = this.getSortingDirection();
    const isSortingFilterApplied = (this.filterParameter.sortField !== this.sort.active || this.filterParameter.sortOrder !== sortDirection);
    this.setFilterParamter();
    if (isSortingFilterApplied && this.topStatsType !== TopStatsTypeEnum.SearchWithNoResults && this.topStatsType !== TopStatsTypeEnum.TotalCost) {
      const sortDirection = this.sort.direction === 'desc' ? 'desc' : 'asc';
      this.topStatData = this.sortData(this.topStatData, this.filterParameter.sortField, sortDirection);
    } else {
      this.fetchPromptData();
    }
  }

  navigateToDashboardPage(): void {
    this.router.navigate(['/dashboard']);
  }

  onMetricChange(event: any) {
    if (event.isUserInput) {
      this.selectedMetricValue = event.source.value;
      switch (this.topStatsType) {
        case TopStatsTypeEnum.TopPrompts:
          this.sortField = this.selectedMetricValue === PromptMetricTypeEnum['Frequency of Use'] ? 'usageCount' : 'lastUsedDate';
          break;
        case TopStatsTypeEnum.TopTeams:
          this.sortField = this.selectedMetricValue === TopTeamsMetricTypeEnum['# of Times Used'] ? 'memberPromptUsageCount' : 'memberCount';
          break;
        default:
          this.sortField = this.selectedMetricValue === ContributorMetricTypeEnum.Flagged ? 'promptFlagCount' :
            (this.selectedMetricValue === ContributorMetricTypeEnum.Submitted ? 'promptSubmissionCount' : 'promptUsageCount');
      }
      this.filterParameter.sortField = this.sortField;
      this.filterParameter.sortOrder = SortDirection.Descending;
      this.fetchPromptData();
    }
  }

  onCountChange(event: any) {
    if (event.isUserInput) {
      this.selectedCountValue = event.source.value;
      this.fetchPromptData();
    }
  }

  onServiceTypeChange(selectedItem: IDropDown<DashBoarTypeEnum>) {
    this.selectedItem = selectedItem;
    this.promptService.serviceType = this.selectedItem.value;
    this.dashboardService.serviceType = this.selectedItem.value;
    this.dashboardService.isDashBoardSelectionChange.next(this.selectedItem.value);
    this.fetchPromptData();
    if (!this.isMetricChangeFilterVisible())
      this.setHeaderTitle();
  }

  isMetricChangeFilterVisible(): boolean {
    return ![TopStatsTypeEnum.SearchWithNoResults, TopStatsTypeEnum.TotalCost].includes(this.topStatsType);
  }

  private fetchPromptData() {
    this.loading = true;
    let apiCall: Observable<PagedResult<any>> = of();
    this.topStatData = [];

    const params: IServiceRequestParams = {
      startDate: new Date(this.selectedDateRange?.startDate ?? this.dashboardService.dateRange.startDate),
      endDate: new Date(this.selectedDateRange?.endDate ?? this.dashboardService.dateRange.endDate),
      filterParamter: this.filterParameter,
      serviceType: this.selectedItem.value ?? DashBoarTypeEnum.Dev,
      metricType: this.selectedMetricValue,
      maxCount: this.selectedCountValue
    };

    switch (this.topStatsType) {
      case TopStatsTypeEnum.TopTeams:
        apiCall = this.dashboardService.getTopTeams(params);
        break;
      case TopStatsTypeEnum.TopPrompts:
        apiCall = this.dashboardService.getTopPrompts(params);
        break;
      case TopStatsTypeEnum.SearchWithNoResults:
        apiCall = this.dashboardService.getNoResultSearchDetails(params);
        break;
      case TopStatsTypeEnum.TotalCost:
        apiCall = this.dashboardService.getCostDetailsForChatPrompts(params);
        break;
      default:
        apiCall = this.dashboardService.getTopContributors(params);
        break;
    }

    apiCall.subscribe({
      next: (response) => {
        this.totalCount = response.totalCount;
        this.topStatData = response.data.map((x: any) => {
          switch (this.topStatsType) {
            case TopStatsTypeEnum.SearchWithNoResults:
              x.lastSearchedOn = x.lastSearchedOn ? this.utilityService.getFormattedUTCDate(x.lastSearchedOn) : x.lastSearchedOn;
              x.name = `<span class="hyperlink-text redirect-link">${x.name}</span>`;
              break;
            case TopStatsTypeEnum.TopTeams:
              x.projectName = `<span class="hyperlink-text redirect-link">${x.projectName}</span>`;
              break;
            case TopStatsTypeEnum.TopPrompts:
              x.lastUsedDate = x.lastUsedDate ? this.utilityService.getFormattedUTCDate(x.lastUsedDate) : x.lastUsedDate;
              x.name = `<span class="hyperlink-text redirect-link">${x.name}</span>`;
              break;
            case TopStatsTypeEnum.TopContributors:
              x.memberName = x.memberName ? this.getformattedUserAvatar(x.memberName, x.memberProfileImageUrl) : x.memberName;
              break;
            case TopStatsTypeEnum.TotalCost:
              x.memberName = x.memberName ? this.getformattedUserAvatar(x.memberName, x.memberProfileImageUrl) : x.memberName;
              x.promptType = `<div class="pos-relative"><img src="/assets/icons/${x.isLibraryPrompt ? 'library-prompt.svg' : 'user-prompt.svg'}" title='${x.isLibraryPrompt ? 'Library Prompt' : 'User Prompt'}'/></div>`;
              break;
          }
          return x;
        });
      },
      error: (e) => {
        this.isException = true;
        console.error(this.isException)
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  private bindData() {
    switch (this.topStatsType) {
      case TopStatsTypeEnum.TopContributors:
        this.header = 'TOP CONTRIBUTORS';
        this.sortByFilterDropDownValues = [
          { value: ContributorMetricTypeEnum.Flagged, label: 'Flagged' },
          { value: ContributorMetricTypeEnum.Submitted, label: 'Submitted' },
          { value: ContributorMetricTypeEnum.Used, label: 'Used' }
        ];
        this.selectedMetricValue = this.sortByFilterDropDownValues.find(x => x.value === ContributorMetricTypeEnum.Submitted)?.value;
        this.illustrationType = Illustration.NoRecordsConfusedResponse;
        this.emptyStateTitle = 'No Submissions, Yet';
        break;
      case TopStatsTypeEnum.TopTeams:
        this.header = 'TOP TEAMS';
        this.sortByFilterDropDownValues = [
          { value: TopTeamsMetricTypeEnum['# of Times Used'], label: '# of Times Used' },
          { value: TopTeamsMetricTypeEnum['# of Users Using Prompts'], label: '# of Users Using Prompts' }
        ];
        this.selectedMetricValue = this.sortByFilterDropDownValues.find(x => x.value === TopTeamsMetricTypeEnum['# of Times Used'])?.value;
        this.illustrationType = Illustration.NoRecordsConfusedResponse;
        this.emptyStateTitle = 'No Teams Created, Yet';
        break;
      case TopStatsTypeEnum.TotalCost:
        this.setTotalCost();
        this.header = 'Total Cost';
        this.emptyStateTitle = 'No Cost Incurred, Yet';
        break;
      case TopStatsTypeEnum.SearchWithNoResults:
        this.setHeaderTitle();
        this.emptyStateTitle = 'No Search with 0 Results!';
        this.emtptyStateDescription = 'Seems like all is well';
        this.selectedDateRange.startDate = moment(new Date(1, 0, 1)).toString(); // All the data needs to be fetched
        this.selectedDateRange.endDate = moment(new Date()).toString();
        break;
      case TopStatsTypeEnum.TopPrompts:
      default:
        this.header = 'TOP PROMPTS';
        this.sortByFilterDropDownValues = [
          { value: PromptMetricTypeEnum['Frequency of Use'], label: '# of Times Used' },
          { value: PromptMetricTypeEnum['Recency of Use'], label: 'Last Used On' }
        ];
        this.selectedMetricValue = this.sortByFilterDropDownValues.find(x => x.value === PromptMetricTypeEnum['Frequency of Use'])?.value;
        this.illustrationType = Illustration.NoRecordsConfusedResponse;
        this.emptyStateTitle = 'No Prompt Used, Yet';
        break;
    };
  }

  private setFilterParamter() {
    if (!this.utilityService.isNullOrUndefined(this.sort)) {
      this.filterParameter.sortField = this.sort.active ?? this.sortField;
      this.filterParameter.sortOrder = this.getSortingDirection();
      this.sortField = this.filterParameter.sortField;
      this.sortDirection = this.filterParameter.sortOrder === SortDirection.Descending ? 'desc' : 'asc';
    }
    this.filterParameter.pageNumber = this.paginator ? this.paginator.pageIndex + 1 : 1;
    this.filterParameter.pageSize = this.paginator ? this.paginator.pageSize : AppConstants.Pagination.pageSize;
  }

  private resetFilterParameter() {
    switch (this.topStatsType) {
      case TopStatsTypeEnum.TopPrompts:
        this.sortField = 'usageCount';
        break;
      case TopStatsTypeEnum.TopTeams:
        this.sortField = 'memberPromptUsageCount';
        break;
      case TopStatsTypeEnum.TotalCost:
        this.sortField = 'cost';
        break;
      case TopStatsTypeEnum.SearchWithNoResults:
        this.sortField = 'searchCount';
        break;
      default:
        this.sortField = 'promptSubmissionCount';
    }
    this.pageSize = AppConstants.Pagination.pageSize;
    this.filterParameter = {
      sortField: this.sortField,
      sortOrder: SortDirection.Descending,
      pageNumber: 1,
      pageSize: this.pageSize
    }
  }

  private getSortingDirection(): SortDirection {
    return (this.sort.direction === 'desc' || this.sort.direction === '') ? SortDirection.Descending : SortDirection.Ascending;
  }

  private sortData(data: any[], columnName: string, direction: 'asc' | 'desc'): any[] {
    return data.sort((valueA, valueB) => this.compareValues(valueA[columnName], valueB[columnName], direction));
  }

  private compareValues(valueA: any, valueB: any, sortOrder: 'asc' | 'desc'): number {
    if (typeof valueA === 'number' && typeof valueB === 'number') {
      return sortOrder === 'asc' ? valueA - valueB : valueB - valueA;
    }

    const parsedValueA = this.parseDate(valueA as string);
    const parsedValueB = this.parseDate(valueB as string);

    if (parsedValueA && parsedValueB) {
      return this.compareDates(parsedValueA, parsedValueB, sortOrder);
    } else if (typeof valueA === 'string' && typeof valueB === 'string') {
      return this.compareStrings(valueA, valueB, sortOrder);
    } else {
      return 0;
    }
  }

  private parseDate(dateString: string): Date | null | undefined {
    let dateObject;
    const dateTimeMatch = /(\d{2}\/\d{2}\/\d{4})\s+<span class="ms-4">(\d{2}:\d{2}\s+[APM]{2})<\/span>/.exec(dateString);

    if (dateTimeMatch) {
      dateObject = moment(dateString, 'DD/MM/YYYY hh:mm A').toDate();
    } else if (!isNaN(new Date(dateString).getTime())) {
      dateObject = new Date(dateString);
    }

    return (this.utilityService.isNullOrUndefined(dateObject)) ? null : dateObject;
  }

  private compareDates(dateA: Date, dateB: Date, sortOrder: 'asc' | 'desc'): number {
    return sortOrder === 'asc' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
  }

  private compareStrings(stringA: string, stringB: string, sortOrder: 'asc' | 'desc'): number {
    return sortOrder === 'asc' ?
      stringA.localeCompare(stringB, undefined, { sensitivity: 'base' }) :
      stringB.localeCompare(stringA, undefined, { sensitivity: 'base' });
  }

  private getformattedUserAvatar(userName: string, profileImgUrl: string): string {
    let alias = '';
    if (this.utilityService.isEmptyOrUndefined(profileImgUrl)) {
      alias = this.shortenNamePipe.transform(userName) + '';
    } else {
      alias = `<img src= "${profileImgUrl}" alt="${userName}" />`
    }

    return '<div class="d-inline-flex align-items-center">' + alias + `<span class="mx-2 hyperlink-text redirect-link">${userName}</span></div>`;
  }

  private setHeaderTitle(): void {
    this.apiClientService.promptsSearchWithNoResults(this.selectedItem.value ?? DashBoarTypeEnum.Dev).subscribe((total: string) => {
      this.header = `SEARCHES WITH NO RESULTS (${total})`;
      this.showSubmitPromptButton = true;
    }, _err => {
      this.header = 'SEARCHES WITH NO RESULTS';
    });
  }

  private setTotalCost(): void {
    this.apiClientService.promptsTotalCost().subscribe(res => {
      const result = Number(res);
      let cost = '$ 0';

      if (result >= 1000000000)
        cost = `$ ${(result / 1000000000).toFixed(2)}B`; // Display in billions
      else if (result >= 1000000)
        cost = `$ ${(result / 1000000).toFixed(2)}M`; // Display in millions
      else if (result >= 1000)
        cost = `$ ${(result / 1000).toFixed(2)}K`; // Display in thousands
      else
        cost = `$ ${result.toFixed(2)}`;

      this.totalCost = cost;
    });
  }

  isTotalCostVisible(): boolean {
    return this.topStatsType === TopStatsTypeEnum.TotalCost;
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

