// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Local
import { CreateTeamComponent } from './create-team/create-team.component';
import { ProjectManagementComponent } from './project-management/project-management.component';

const projectTeamManagementRoutes: Routes = [
  { path: '', component: ProjectManagementComponent },
  { path: 'create-team', component: CreateTeamComponent }
];

@NgModule({
  imports: [RouterModule.forChild(projectTeamManagementRoutes)],
  exports: [RouterModule]
})
export class ProjectTeamManagementRoutingModule { }
