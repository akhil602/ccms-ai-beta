// Core
import { Injectable } from '@angular/core';
import { Observable, of, catchError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

// Local
import { HttpClientService } from '../httpclient/httpclient.service';
import { ConfigurationService } from '../configuration/configuration.service';
import { APIResponse } from 'src/app/Interfaces/APIResponse';

@Injectable({ providedIn: 'root' })
export class AuthService {
  public isAuthenticated: boolean;
  constructor(
    private configService: ConfigurationService,
    private httpClient: HttpClientService
  ) {}

  generateSSOToken(emailId?: string): Observable<APIResponse> {
    return this.httpClient
      .post<string>(
        `${this.configService.apiAddress}api/user/signin-sso`,
        emailId
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return of(error?.error?.text);
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  regernateToken(memberId: number) {
    return this.httpClient.post<any>(`${this.configService.apiAddress}api/user/regenerate-token/${memberId}`, null);
  }

  revokeToken(memberId: number) {
    return this.httpClient.put<any>(`${this.configService.apiAddress}api/user/revoke-token/${memberId}`, null);
  }

  getLocalStorageValue(key: string): any {
    return localStorage.getItem(key);
  }

  setLocalStorageValue(key: string, value: string): void {
    localStorage.setItem(key, value);
  }

}
