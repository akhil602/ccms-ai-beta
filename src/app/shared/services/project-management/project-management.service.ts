// Angular
import { Injectable } from '@angular/core';

// Third party
import { BehaviorSubject } from 'rxjs';

// Local
import { HttpClientService } from '../httpclient/httpclient.service';
import { ConfigurationService } from '../configuration/configuration.service';
import { DataTableColumnHeaderModel } from '../../interface/table/data-model';
import { ActionType, HeaderFieldType, IColumnHeader } from '../../interface/table/column-header';
import { FilterParameter } from '../../interface/table/filter-paramter';
import { IProjectTeam, IProject } from '../../interface/project/project-management';
import { PagedResult } from 'src/app/core/classes/paged-result';
import { DashBoarTypeEnum } from '../../interface/enums/dashboard.enum';

@Injectable({
  providedIn: 'root'
})
export class ProjectManagementService {

  cellRowClickEvent = new BehaviorSubject<{value: any, type: string}>({type: '', value: ''});

  constructor(
    private httpClientService: HttpClientService,
    private configurationService: ConfigurationService,
  ) { }

  getProjectTeamDetails(projectId: number, params: FilterParameter) {
    const httpParams = this.getFilterParam(params);
    return this.httpClientService.fetch<PagedResult<IProjectTeam>>(`${this.configurationService.apiAddress}api/project/${projectId}?${httpParams}`);
  }

  getAllProjects(params: FilterParameter) {
    const httpParams = this.getFilterParam(params);
    return this.httpClientService.fetch<PagedResult<IProject>>(`${this.configurationService.apiAddress}api/project/all?`+httpParams);
  }

  removeUser(projectId: number, memberId: number) {
    return this.httpClientService.put(`${this.configurationService.apiAddress}api/project/remove-user?projectId=${projectId}&memberId=${memberId}`, null);
  }

  deactivateProject(projectId: number) {
    return this.httpClientService.put(`${this.configurationService.apiAddress}api/project/deactivate-project/${projectId}`, null);
  }

  addMembers(projectId: number, membersInfo: {memberId: number, roleId: number}[]) {
    return this.httpClientService.post(`${this.configurationService.apiAddress}api/project/add-members?projectId=${projectId}`, membersInfo);
  }

  createProject(projectName: string) {
    return this.httpClientService.post(`${this.configurationService.apiAddress}api/project/create`, projectName);
  }

  getCodingConvention(projectId: number, serviceType: DashBoarTypeEnum) {
    return this.httpClientService.fetch<{isSuccess: boolean, message: string, data: {codingConvention: string}}>(`${this.configurationService.apiAddress}api/project/coding-convention/${projectId}?serviceType=${serviceType}`);
  }
  
  addJiraBoard(data: any) {
    return this.httpClientService.post<{isSuccess: boolean, message: string}>(`${this.configurationService.apiAddress}api/project/save-project-jira-boards`, data);
  }

  getJiraBoard(projectId: number) {
    return this.httpClientService.fetch<PagedResult<IProjectTeam>>(`${this.configurationService.apiAddress}api/project/jiraboard/${projectId}`);
  }

  deactivateJiraBoard(boardId: number) {
    return this.httpClientService.put(`${this.configurationService.apiAddress}api/project/deactivate-jira-board?jiraBoardId=${boardId}`, null);
  }

  addOrUpdateCodingConvention(projectId: number, memberId: number, serviceTyoe: DashBoarTypeEnum, codingConvention: string) {
    return this.httpClientService.post<{isSuccess: boolean, message: string}>(`${this.configurationService.apiAddress}api/project/coding-convention/${projectId}?memberId=${memberId}&serviceType=${serviceTyoe}`, codingConvention);
  }

  getColumnHeaders(tab: 'project-management' | 'project-team-detail') {
    switch(tab) {
      case 'project-management':
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'projectName', 'Project Team'), width: 18,
            callback: (content: any, col: IColumnHeader) =>  this.cellRowClickEvent.next({value: {row: content, col: col}, type: 'promptUsageCount'})
          },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Number, 'memberCount', '# of Team Members'), width: 35, },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'createdOn', 'Created On'), width: 27,  },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Date, 'updatedOn', 'Last Modified On'), width: 16, },
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Action, 'actions', ''), width: 16, sort: false,
            actions: [{type: ActionType.DeactivateTeam, header: 'Deactivate Team'}]
          },

        ];
      case 'project-team-detail':
        return [
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'memberName', 'Team Member'), width: 80},
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'htmlEmail', 'Email Address'), width: 120,},
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Html, 'htmlTokenAccess', 'Access Token'), sort: false, copyField: {copy: true, field: 'accessTokenCopyText'}, width: 150},
          { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Action, 'actions', ''), sort: false, width: 160,
            actions: [{type: ActionType.RevokeAccess, header: 'Revoke Access'},
                      {type: ActionType.RegenrateToken, header: 'Regenerate Token'},
                      {type: ActionType.RemoveUser, header: 'Remove User'},
                    ]
          },
        ];
      default:
        return [];
    }
  }

  private getFilterParam(filterParams: FilterParameter) {
    return `sortOrder=${filterParams.sortOrder}&sortField=${filterParams.sortField}&pageSize=${filterParams.pageSize}&pageNumber=${filterParams.pageNumber}`;
  }
}
