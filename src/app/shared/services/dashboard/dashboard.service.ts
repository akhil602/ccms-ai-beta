// Angular
import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';

// Third party
import { BehaviorSubject, Subject } from 'rxjs';
import * as moment from 'moment';

// Local
import { HttpClientService } from '../httpclient/httpclient.service';
import { ConfigurationService } from '../configuration/configuration.service';
import { DashBoarTypeEnum as ServiceType, TopStatsTypeEnum } from '../../interface/enums/dashboard.enum';
import { IDashboardRange } from '../../interface/dashboard/IDashBoard';
import { PagedResult } from 'src/app/core/classes/paged-result';
import { ITopPrompts } from '../../interface/chart/ITopPrompts';
import { HeaderFieldType, IColumnHeader } from '../../interface/table/column-header';
import { DataTableColumnHeaderModel } from '../../interface/table/data-model';
import { IServiceRequestParams } from '../../interface/dashboard/ServiceMetricParams';
import { TopRecords } from '../../interface/top-stats/top-stats';
import { ITopContributors } from '../../interface/chart/ITopContributors';
import { ITopTeams } from '../../interface/chart/ITopTeams';
import { ISearchWithNoResults } from '../../interface/chart/ISearchWithNoResults';
import { UtilityService } from '../utility/utility.service';
import { IPrompt } from '../../interface/prompt/prompt';
import { IChatPromptCostDetails } from '../../interface/chart/IChatPromptCostDetails';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  dateRange: IDashboardRange;
  topRecordsDropDownValues: TopRecords[];
  topStatsType: TopStatsTypeEnum;
  serviceType: ServiceType;
  cellRowClickEvent = new BehaviorSubject<{ value: any, type: string }>({ type: '', value: '' });

  constructor(
    private httpClientService: HttpClientService,
    private configurationService: ConfigurationService,
    private utilityService: UtilityService,
  ) {
    this.dateRange = {
      startDate: moment(new Date().setMonth(new Date().getMonth() - 1)).format('YYYY-MM-D'),
      endDate: moment().format('YYYY-MM-D')
    }
    this.topRecordsDropDownValues = [
      { value: 20, label: 20 },
      { value: 40, label: 40 },
      { value: 60, label: 60 },
      { value: 80, label: 80 },
      { value: 100, label: 100 },
    ];
  }
  public isDashBoardSelectionChange = new Subject();

  getTopPrompts(topParams: IServiceRequestParams) {
    let option = this.getFilterParam(topParams);
    return this.httpClientService.fetch<PagedResult<ITopPrompts>>(`${this.configurationService.apiAddress}api/Dashboard/top-prompts`, option);
  }

  getTrendsByUserStories() {
    return this.httpClientService.fetch<any>(`${this.configurationService.apiAddress}api/dashboard/bug-trends-by-user-stories`);
  }

  getTopTeams(topParams: IServiceRequestParams) {
    const params = this.getFilterParam(topParams);
    return this.httpClientService.fetch<PagedResult<ITopTeams>>(`${this.configurationService.apiAddress}api/Dashboard/top-teams`, params);
  }

  getTopContributors(topParams: IServiceRequestParams) {
    const params = this.getFilterParam(topParams);
    return this.httpClientService.fetch<PagedResult<ITopContributors>>(`${this.configurationService.apiAddress}api/Dashboard/top-contributors`, params);
  }

  getTopKeywordsSearched(startDate: Date, endDate: Date, serviceType: ServiceType, maxCount = 15) {
    let params = new HttpParams();

    params = params.set('startDate', this.getISODate(startDate));
    params = params.set('endDate', this.getISODate(endDate));

    params = params.set('maxCount', maxCount);
    params = params.set('serviceType', serviceType);

    return this.httpClientService.fetch<{ keyword: string, searchCount: number, category: string }[]>(`${this.configurationService.apiAddress}api/Dashboard/top-keywords-searched`, params);
  }

  getNoResultSearchDetails(topParams: IServiceRequestParams) {
    const params = this.getFilterParam(topParams);
    return this.httpClientService.fetch<PagedResult<ISearchWithNoResults>>(`${this.configurationService.apiAddress}api/Dashboard/no-result-search-details`, params);
  }

  getCostDetailsForChatPrompts(topParams: IServiceRequestParams) {
    const params = this.getPageFilterParams(topParams);
    return this.httpClientService.fetch<PagedResult<IChatPromptCostDetails>>(`${this.configurationService.apiAddress}api/Chat/cost-details`, params);
  }

  getColumnHeaders(topStatsType: TopStatsTypeEnum): any[] {
    switch (topStatsType) {
      case TopStatsTypeEnum.TopContributors:
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Contributor'), width: 460 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'emailId', 'Email Address'), width: 300 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'promptFlagCount', 'Flagged'), width: 180 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'promptSubmissionCount', 'Submitted'), width: 180 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'promptUsageCount', 'Used'), width: 180 },
        ];
      case TopStatsTypeEnum.TopTeams:
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'projectName', 'Team'), width: 750 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'memberCount', '# of Users Using Prompts'), width: 200 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'memberPromptUsageCount', '# of Times Used'), width: 180 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'lastUsedDate', 'Last Used On'), width: 180 },
        ];
      case TopStatsTypeEnum.TopPrompts:
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'name', 'Prompt Title'), width: 300,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'promptTitle' })
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'content', 'Prompt'), width: 650, sort: false },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Alink, 'usageCount', '# of Times Used'), width: 150,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'statsUsageCount' })
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'lastUsedDate', 'Last Used On'), width: 250 },
        ];
      case TopStatsTypeEnum.TotalCost:
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'prompt', 'Prompt'), width: 50 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'promptType', ' '), width: 6, sort: false },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'totalTokens', '# of Tokens'), width: 15 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'cost', 'Cost ($)'), width: 15 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'User'), width: 20 },
        ];
      case TopStatsTypeEnum.SearchWithNoResults:
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'keyword', 'Keywords'), width: 650 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'searchCount', '# of Times Searched'), width: 250 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'lastSearchedOn', 'Last Searched On'), width: 170 },
        ];
      default:
        return [];
    }
  }

  getServiceTypeFilterOptions(topStatsType: TopStatsTypeEnum) {
    switch (topStatsType) {
      case TopStatsTypeEnum.TopTeams:
        return [
          { label: 'Dev', value: ServiceType.Dev },
          { label: 'QA', value: ServiceType.QA },
        ];
      default:
        return [
          { label: 'Dev', value: ServiceType.Dev },
          { label: 'Product', value: ServiceType.Product },
          { label: 'QA', value: ServiceType.QA }
        ];
    }
  }

  private getFilterParam(value: IServiceRequestParams) {
    let params = new HttpParams();
    value.maxCount = value.maxCount ?? 10;

    if (!this.utilityService.isNullOrUndefined(value.metricType)) {
      params = params.set('metricType', value.metricType!);
    }

    params = params.set('serviceType', value.serviceType);
    params = params.set('maxCount', value.maxCount);

    if (value.filterParamter) {
      params = params.set('sortOrder', value.filterParamter.sortOrder);
      params = params.set('pageSize', value.filterParamter.pageSize);
      if (value.filterParamter.sortField !== '') {
        params = params.set('sortField', value.filterParamter.sortField);
      }
      params = params.set('pageNumber', value.filterParamter.pageNumber);
    }

    if (value.startDate) {
      params = params.set('startDate', this.getISODate(value.startDate));
    }

    if (value.endDate) {

      params = params.set('endDate', this.getISODate(value.endDate));
    }

    return params;
  }

  private getPageFilterParams(value: IServiceRequestParams) {
    let params = new HttpParams();

    if (value.filterParamter) {
      params = params.set('sortOrder', value.filterParamter.sortOrder);
      params = params.set('pageSize', value.filterParamter.pageSize);

      if (value.filterParamter.sortField !== '') {
        params = params.set('sortField', value.filterParamter.sortField);
      }

      params = params.set('pageNumber', value.filterParamter.pageNumber);
    }

    return params;
  }

  private getISODate(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes() - date.getTimezoneOffset())
      .toISOString().split('T')[0];
  }
}
