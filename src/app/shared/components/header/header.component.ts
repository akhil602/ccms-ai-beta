// Core
import { Component } from '@angular/core';

// Third Party
import { MsalService } from '@azure/msal-angular';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  displayName: string | undefined;
  constructor(private msalAuthService: MsalService) {}

  ngOnInit(): void {
    if (this.msalAuthService.instance.getActiveAccount()) {
      this.setDisplayName();
    } else {
      const activeAccounts = this.msalAuthService.instance.getAllAccounts();
      this.msalAuthService.instance.setActiveAccount(activeAccounts[0]);
      this.setDisplayName();
    }
  }

  setDisplayName() {
    const loggedInAccount = this.msalAuthService.instance.getActiveAccount();
    this.displayName = loggedInAccount?.name;
  }

  logout() {
    this.msalAuthService.logoutRedirect({
      postLogoutRedirectUri: '/',
    });
  }
}
