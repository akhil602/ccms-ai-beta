// Core
import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

// Third Party
import { Observable } from 'rxjs';

// Local
import { ConfigurationService } from '../configuration/configuration.service';
import { HttpClientService } from '../httpclient/httpclient.service';
import { DataTableColumnHeaderModel } from '../../interface/table/data-model';
import { HeaderFieldType } from '../../interface/table/column-header';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { ProjectTeam } from '../../interface/team/project-team';
import { APIResponse } from 'src/app/Interfaces/APIResponse';

interface ProjectDetails {
  emailId: string;
  projectDetails: { name: string }[];
}
@Injectable({
  providedIn: 'root',
})
export class TeamService {
  createTeamForm: FormGroup;
  columnHeaders = [
    { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Input, 'emailId', 'Email Address'), width: 30, sort: false },
    { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Input, 'name', 'Name'), width: 25, sort: false },
    { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Dropdown, 'role', 'Role'), sort: false, width: 20 },
    { headerData: new DataTableColumnHeaderModel(HeaderFieldType.Chip, 'projectTeams', 'Additional Project Teams'), sort: false, width: 25 }
  ];

  constructor(
    private fb: FormBuilder,
    private configService: ConfigurationService,
    private httpClientService: HttpClientService) {
    this.createTeamForm = this.fb.group({
      title: ['', Validators.required],
      member: ['', [Validators.required, Validators.pattern(AppConstants.EmidsEmailRegex)]],
      membersArray: this.fb.array([], Validators.required),
    });
  }

  checkIfProjectNameExists(projectName: string): Observable<{ isSuccess: boolean }> {
    return this.httpClientService.get<{ isSuccess: boolean }>(`${this.configService.apiAddress}api/project/duplicate-name-check?name=${projectName}`);
  }

  fetchProjectDetails(emailIds: string[]): Observable<ProjectDetails[]> {
    const emailsQueryString = emailIds.join('&emailIds=');
    return this.httpClientService.get<any>(`${this.configService.apiAddress}api/project/members-project-details?emailIds=${emailsQueryString}`)
  }

  createTeam(team: ProjectTeam) {
    return this.httpClientService.post<APIResponse>(`${this.configService.apiAddress}api/project/create`, team);
  }

  addTeamMembers(members: ProjectTeam) {
    return this.httpClientService.post<APIResponse>(`${this.configService.apiAddress}api/project/add-members`, members);
  }

  fetchAllRoles() {
    return this.httpClientService.get<[{id: number, name: string}]>(`${this.configService.apiAddress}api/project/get-all-roles`);
  }
}
