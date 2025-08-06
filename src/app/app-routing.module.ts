// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Third party
import { MsalGuard } from '@azure/msal-angular';
import { BrowserUtils } from '@azure/msal-browser';

// Local
import { LoginComponent } from './components/login/login.component';
import { RoleResolver } from './resolver/roles.resolver';
import { RouteGuard } from './guards/route.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  // {
  //   path: 'dashboard',
  //   canActivate: [MsalGuard, RouteGuard],
  //   resolve: { roles: RoleResolver },
  //   loadChildren: () =>
  //     import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  // },
  {
    path: 'chat',
    canActivate: [MsalGuard, RouteGuard],
    resolve: { roles: RoleResolver },
    loadChildren: () => import('./chat/chat.module').then((m) => m.ChatModule),
  },
  {
    path: 'prompt',
    loadChildren: () =>
      import('./prompt-management/prompt-management.module').then(
        (m) => m.PromptManagementModule
      ),
  },
  {
    path: 'project-management',
    loadChildren: () =>
      import('./project-team-management/project-team-management.module').then(
        (m) => m.ProjectTeamManagementModule
      ),
  },
  // {
  //   path: 'prompt',
  //   canActivate: [MsalGuard, RouteGuard],
  //   resolve: { roles: RoleResolver },
  //   loadChildren: () =>
  //     import('./prompt-management/prompt-management.module').then(
  //       (m) => m.PromptManagementModule
  //     ),
  // },
  // {
  //   path: 'project-management',
  //   canActivate: [MsalGuard, RouteGuard],
  //   resolve: { roles: RoleResolver },
  //   loadChildren: () =>
  //     import('./project-team-management/project-team-management.module').then(
  //       (m) => m.ProjectTeamManagementModule
  //     ),
  // },
  { path: '**', redirectTo: '/dashboard' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      // Don't perform initial navigation in iframes or popups
      initialNavigation:
        !BrowserUtils.isInIframe() && !BrowserUtils.isInPopup()
          ? 'enabledNonBlocking'
          : 'disabled', // Set to enabledBlocking to use Angular Universal
    }),
  ],
  exports: [RouterModule],
})

export class AppRoutingModule { }


