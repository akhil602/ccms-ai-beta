// Angular
import { Injectable } from '@angular/core';

// Third party
import { BehaviorSubject, catchError, throwError } from 'rxjs';

// Local
import { ConfigurationService } from '../configuration/configuration.service';
import { HttpClientService } from '../httpclient/httpclient.service';
import { IPrompt } from '../../interface/prompt/prompt';
import { FilterParameter } from '../../interface/table/filter-paramter';
import { DataTableColumnHeaderModel } from '../../interface/table/data-model';
import { HeaderFieldType, IColumnHeader } from '../../interface/table/column-header';
import { DashBoarTypeEnum } from '../../interface/enums/dashboard.enum';
import { PreferenceType } from '../../interface/enums/preferanceType.enum';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { HttpErrorResponse } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})
export class PromptService {

  cellRowClickEvent = new BehaviorSubject<{ value: any, type: string }>({ type: '', value: '' });
  tabName: string;
  serviceType: DashBoarTypeEnum;

  constructor(
    private httpClientService: HttpClientService,
    private configurationService: ConfigurationService,
  ) { }

  getAllPrompts(serviceType: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);

    return this.httpClientService.fetch<{ data: IPrompt[], totalCount: number }>(`${this.configurationService.apiAddress}api/Prompt/all-prompts?serviceType=${serviceType}` + httpParams);
  }

  getNewSubmissionPrompts(serviceType: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);

    return this.httpClientService.fetch<{ data: IPrompt[], totalCount: number }>(`${this.configurationService.apiAddress}api/Prompt/new-prompts?serviceType=${serviceType}` + httpParams);
  }

  getFlaggedPrompts(serviceType: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);

    return this.httpClientService.fetch<{ data: IPrompt[], totalCount: number }>(`${this.configurationService.apiAddress}api/Prompt/flagged-prompts?serviceType=${serviceType}` + httpParams);
  }

  getUsedPrompts(serviceType: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);

    return this.httpClientService.fetch<{ data: IPrompt[], totalCount: number }>(`${this.configurationService.apiAddress}api/Prompt/used-prompts?serviceType=${serviceType}` + httpParams);
  }

  getPromptDetails(promptId: number) {
    return this.httpClientService.fetch<any>(`${this.configurationService.apiAddress}api/Prompt/prompt-details?promptId=${promptId}`);
  }

  acceptPrompt(promptId: number) {
    return this.httpClientService.put(`${this.configurationService.apiAddress}api/prompt/accept/${promptId}`, null);
  }

  rejectPrompt(promptId: number, reason: string) {
    return this.httpClientService.put(`${this.configurationService.apiAddress}api/prompt/reject/${promptId}?reason=${reason}`, null);
  }

  updatePrompt(promptId: number, prompt: any) {
    return this.httpClientService.put<APIResponse>(`${this.configurationService.apiAddress}api/prompt/update-accept/${promptId}`, prompt);
  }

  submitNewPrompt(prompt: any) {
    return this.httpClientService.post<APIResponse>(`${this.configurationService.apiAddress}api/prompt/submit-new-prompt`, prompt);
  }

  savePromptResponsePreference(preferanceType: PreferenceType, promptId: number) {
    return this.httpClientService.post<APIResponse>(`${this.configurationService.apiAddress}api/prompt/response-preference`, { PreferenceType: preferanceType, promptId: promptId })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  getUsedPromptHistory(promptId: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);
    return this.httpClientService.fetch<any>(`${this.configurationService.apiAddress}api/Prompt/used-prompt-history/${promptId}?` + httpParams);
  }

  getFlaggedPromptHistory(promptId: number, filterParams: FilterParameter) {
    const httpParams = this.getFilterParam(filterParams);
    return this.httpClientService.fetch<any>(`${this.configurationService.apiAddress}api/Prompt/flagged-prompt-history/${promptId}?` + httpParams);
  }

  getColumnHeaders(tab: string) {
    switch (tab) {
      case 'All':
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptUsageCount', 'Fir No'), width: 12,
            cell: (element: IPrompt, col: IColumnHeader) => `${element.promptUsageCount}`,
            callback: (content: string) => this.cellRowClickEvent.next({ value: content, type: 'promptUsageCount' })
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'promptTitle', 'PS(Police station)'), width: 20,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'promptTitle' })
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptContent', 'First Information Content'), width: 28,
            cell: (element: IPrompt) => `${element.promptContent}`, sort: false
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptActionDate', 'Date & Time of FIR'), width: 20,
            cell: (element: IPrompt) => `${element.promptContent}`, sort: false
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Name of Criminal'), width: 20,
            cell: (element: IPrompt) => `${element.memberName}`
          },
          // {
          //   headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Type Of Info'), width: 16,
          //   cell: (element: IPrompt) => `${element.memberName}`
          // },
          // { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'promptActionDate', 'Occurrence of Offence'), width: 11 },
          // { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'promptContent', 'Place of Occurance'), width: 11 },
        ];
      case 'Flagged':
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'promptTitle', 'Case Title '), width: 18,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'promptTitle' })
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptContent', 'Case'), width: 35,
            cell: (element: IPrompt) => `${element.promptContent}`, sort: false
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptFlaggedReason', 'Reason'), width: 27,
            cell: (element: IPrompt) => `${element.promptFlaggedReason}`, sort: false
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Flagged By'), width: 16,
            cell: (element: IPrompt) => `${element.memberName}`
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'promptActionDate', 'Flagged On'), width: 11 },
        ];
      case 'Used':
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'promptTitle', 'Case Title '), width: 24,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'promptTitle' })
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptContent', 'Case'), width: 60,
            cell: (element: IPrompt) => `${element.promptContent}`, sort: false
          },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Alink, 'promptUsageCount', '# of Times Used'), width: 16,
            cell: (element: IPrompt, col: IColumnHeader) => `${element.promptUsageCount}`,
            callback: (content: string) => this.cellRowClickEvent.next({ value: content, type: 'promptUsageCount' })
          },
        ];
      case 'Flagging History':
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Flagged By'), width: 25,
            cell: (element: IPrompt) => `${element.memberName}`
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'actionDate', 'Flagged On'), width: 15 },
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'reason', 'Reason'), width: 25, sort: false,
            cell: (element: any) => `${element.reason}`
          },
        ];
      case 'Usage History':
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Used By'), width: 28 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'actionDate', 'Used On'), width: 18 },
        ];
      case 'New Submissions':
        return [
          {
            headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'promptTitle', 'Case Title '), width: 22,
            callback: (content: IPrompt, col: IColumnHeader) => this.cellRowClickEvent.next({ value: content, type: 'promptTitle' })
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Text, 'promptContent', 'Case'), width: 34, sort: false },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Submitted By'), width: 16 },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'promptActionDate', 'Submitted On'), width: 12 },
        ];
      default:
        return [];
    }
  }

  private getFilterParam(filterParams: FilterParameter) {
    return `&sortOrder=${filterParams.sortOrder}&sortField=${filterParams.sortField}&pageSize=${filterParams.pageSize}&pageNumber=${filterParams.pageNumber}`;
  }
}
