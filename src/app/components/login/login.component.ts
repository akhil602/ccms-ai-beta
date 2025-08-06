// Core
import { Router } from '@angular/router';
import { Component, Inject } from '@angular/core';
import { MsalService, MsalBroadcastService, MSAL_GUARD_CONFIG, MsalGuardConfiguration } from '@azure/msal-angular';
import {
  AuthenticationResult,
  RedirectRequest,
  EventMessage,
  EventType,
} from '@azure/msal-browser';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { AuthService } from 'src/app/shared/services/auth/auth.service';
import { HttpClientService } from 'src/app/shared/services/httpclient/httpclient.service';
import { environment } from 'src/environments/environment';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { UserService } from 'src/app/shared/services/user/user.service';

type ProfileType = {
  displayName?: string;
  mail?: string;
  id?: string;
};

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  private readonly _destroying$ = new Subject<void>();

  constructor(
    @Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
    private msalAuthService: MsalService,
    private msalBroadcastService: MsalBroadcastService,
    private router: Router,
    private authService: AuthService,
    private http: HttpClientService,
    private userService: UserService
  ) { }

  ngOnInit() {
    // this.msalBroadcastService.msalSubject$
    //   .pipe(
    //     filter((msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS), takeUntil(this._destroying$)
    //   )
    //   .subscribe({
    //     next: (result: EventMessage) => {
    //       const payload = result.payload as AuthenticationResult;
    //       this.msalAuthService.instance.setActiveAccount(payload.account);
    //       this.setProfile();
    //     },
    //     error: (error) => console.log(error),
    //   });
  }

  // setProfile() {
  //   this.http
  //     .get<ProfileType>(`${environment.microsoftGraphEndpoint}me`)
  //     .pipe(takeUntil(this._destroying$))
  //     .subscribe({
  //       next: (profile) => {
  //         this.generateAndSetToken(profile);
  //       },
  //       error: (error) => console.log(error),
  //     });
  // }

  // fetchUserRoles(): void {
  //   this.userService.initializeUserRoles().subscribe((data) => {
  //     this.userService.userRole.push(data.data.roleId);
  //     this.navigateToDashboard();
  //   })
  // }

  // generateAndSetToken(profile: ProfileType) {
  //   this.authService
  //     .generateSSOToken(profile.mail)
  //     .pipe(takeUntil(this._destroying$))
  //     .subscribe({
  //       next: (response: APIResponse) => {
  //         if (response.isSuccess) {
  //           this.authService.setToken(response.data as unknown as string);
  //           this.fetchUserRoles();
  //         }
  //       },
  //       error: (error) => console.log(error),
  //     });
  // }

  navigateToDashboard() {
    if (this.msalAuthService.instance.getAllAccounts().length > 0) {
      this.router.navigate(['/dashboard']);
    }
  }

  login() {
    this.router.navigate(['/dashboard']);
    // if (this.msalGuardConfig.authRequest) {
    //   this.msalAuthService.loginRedirect({
    //     ...this.msalGuardConfig.authRequest,
    //   } as RedirectRequest);
    // } else {
    //   this.msalAuthService.loginRedirect();
    // }
  }

  ngOnDestroy(): void {
    this._destroying$.next(undefined);
    this._destroying$.complete();
  }
}


