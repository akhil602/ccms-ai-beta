import { Injectable } from '@angular/core';
import { HttpClientService } from '../httpclient/httpclient.service';
import { Observable, of } from 'rxjs';

// Local
import { ConfigurationService } from '../configuration/configuration.service';
import { Roles } from '../../interface/enums/roles';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  userRole :number[] = [];
  allRolesEnum: Roles;
  allRolesRaw: {id: number, name: string}[] = []
  rolesMapping: { [key: string]: number[]} = {
    'dashboard': [],
    'chat': [],
    'prompt': [],
    'project-management': []
  }

  constructor(
    private configurationService: ConfigurationService,
    private httpClient: HttpClientService
  ) {}

  initializeUserRoles(): Observable<{
    data: { roleId: number };
  }> {
    if (this.userRole.length) {
      return of({ data: { roleId: this.userRole[0] } });
    }

    return this.httpClient.get(
      `${this.configurationService.apiAddress}api/user/get-role`
    );
  }

  getAllRoles(): Observable<{id: number, name: string}[]> {
    if(this.allRolesEnum) {
      return of(this.allRolesRaw)
    }
    return this.httpClient.get<[{id: number, name: string}]>(`${this.configurationService.apiAddress}api/project/get-all-roles`);
  }
}
