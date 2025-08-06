// Angular
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';

// Third party
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Subscription } from 'rxjs';

// Local
import { AppConstants } from 'src/app/core/constant/app.constant';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { ClickedRowData, SortDirection } from 'src/app/shared/interface/table/data-model';
import { FilterParameter } from 'src/app/shared/interface/table/filter-paramter';
import { DashboardService } from 'src/app/shared/services/dashboard/dashboard.service';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';
import { SpinnerService } from 'src/app/shared/services/spinner/spinner';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';

@Component({
  selector: 'top-stats-drawer',
  templateUrl: './top-stats-drawer.component.html',
  styleUrls: ['./top-stats-drawer.component.css']
})
export class TopStatsDrawerComponent implements OnInit, OnDestroy {

  promptData: any[] = [];
  totalCount = 0;
  currentSelectedPrompt: any;
  filterParameter: FilterParameter;
  pageSize = AppConstants.Pagination.pageSize;
  availableTabs = [ 'Details', 'Flagging History', 'Usage History' ];
  currentTab = this.availableTabs[0];
  tabIndex: number = 0; // Default would be Details view
  columnHeaders: any[] = [];
  cellRowClickEventSubscription: Subscription;
  serviceType: DashBoarTypeEnum;
  loading = true;
  toggled = false;
  sortField = '';
  sortDirection: 'desc' | 'asc' = 'desc';
  clickedPropmptId = 0;

  @ViewChild(MatSort) sort: MatSort;
  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private dashboardService: DashboardService,
    private promptService: PromptService,
    private utilityService: UtilityService,
    private spinnerService: SpinnerService
  ) { }

  ngOnInit(): void {
    this.bindEvent();
  }

  ngOnDestroy(): void {
    this.cellRowClickEventSubscription.unsubscribe();
    this.dashboardService.cellRowClickEvent.next({type: '', value: ''});
  }

  onPromptGridChange(event: {sort: MatSort, paginator: MatPaginator}) {
    this.sort = event.sort;
    this.paginator = event.paginator;
    this.setFilterParamter();
    this.fetchPromptData(false);
  }

  tabClick(event: string) {
    this.currentTab = event;
    this.resetFilterParameter();
    this.fetchPromptData(false);
  }

  tabIndexChange(event: number) {
    this.tabIndex = event;
  }

  closeSideNav() {
    this.toggled = false;
    this.currentSelectedPrompt = '';
  }

  private bindEvent() {
    this.cellRowClickEventSubscription = this.dashboardService.cellRowClickEvent.subscribe((result: ClickedRowData) => {
      if (result.type !== '' || result.value !== '') {
        this.currentTab = result.type === 'statsUsageCount' ? 'Usage History' : 'Details';
        this.tabIndex = this.availableTabs.findIndex(x => x === this.currentTab);
        this.clickedPropmptId = result.value.promptId;
        this.resetFilterParameter();
        this.fetchPromptData();
      }
    });
  }

  private getPromptDetails(promptId: number) {
    this.spinnerService.spinnerStart();
    this.promptService.getPromptDetails(promptId).subscribe({
      next: (response) => {
        this.toggled = true;
        response.content = `${response.content}`.replace(/\n/g, "<br>");
        this.currentSelectedPrompt = response;
        this.spinnerService.spinnerTimeOut();
      },
      error: (e) => {
        console.error(e);
        this.spinnerService.spinnerTimeOut();
      }
    })
  }

  private fetchPromptData(isPromptDataReqd = true) {
    if (isPromptDataReqd && this.clickedPropmptId !== 0) {
      this.getPromptDetails(this.clickedPropmptId);
    }

    this.columnHeaders = this.promptService.getColumnHeaders(this.currentTab);
    let apiCall;
    this.promptData = [];

    switch(this.currentTab) {
      case 'Flagging History':
        apiCall = this.promptService.getFlaggedPromptHistory(this.clickedPropmptId, this.filterParameter);
        break;
      case 'Usage History':
        apiCall = this.promptService.getUsedPromptHistory(this.clickedPropmptId, this.filterParameter);
        break;
    }

    this.loading = true;
    apiCall?.subscribe({
      next: (response) => {
        this.totalCount = response?.actionHistory?.totalCount;
        this.promptData = response?.actionHistory?.data?.map((x: any) => {
          if (x?.memberName) {
            x.memberName = x.memberName ? this.utilityService.getformattedUserAvatar(x.memberName, x.memberProfileImageUrl) : x.memberName;
          }
          if (this.currentTab === 'Usage History' && x?.actionDate) {
            x.actionDate = x.actionDate ? this.utilityService.getFormattedUTCDate(x.actionDate) : x.actionDate;
          }
          return x;
        });
      },
      error: (e) => {
        console.error(e);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  private setFilterParamter() {
    if (!this.utilityService.isNullOrUndefined(this.sort)) {
      this.filterParameter.sortField = this.sort.active ?? 'actionDate';
      this.filterParameter.sortOrder = (this.sort.direction === 'desc' || this.sort.direction === '') ? SortDirection.Descending : SortDirection.Ascending;
      this.sortField = this.filterParameter.sortField;
      this.sortDirection = this.filterParameter.sortOrder === SortDirection.Descending ? 'desc' : 'asc';
    }
    this.filterParameter.pageNumber = this.paginator ? this.paginator.pageIndex + 1 : 1;
    this.filterParameter.pageSize = this.paginator ? this.paginator.pageSize : AppConstants.Pagination.pageSize;
  }

  private resetFilterParameter() {
    this.sortField = 'actionDate';
    this.sortDirection = 'desc';
    this.pageSize = AppConstants.Pagination.pageSize;
    this.filterParameter = {
      sortField: this.sortField,
      sortOrder: SortDirection.Descending,
      pageNumber: 1,
      pageSize: this.pageSize
    }
  }
}
