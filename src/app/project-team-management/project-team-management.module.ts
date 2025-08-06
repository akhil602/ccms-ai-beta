// Angular
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

// Local
import { CreateTeamComponent } from './create-team/create-team.component';
import { ProjectManagementComponent } from './project-management/project-management.component';
import { ProjectTeamDetailComponent } from './project-team-detail/project-team-detail.component';
import { SharedModule } from '../shared/shared.module';
import { ProjectTeamManagementRoutingModule } from './project-team-management-routing.module';
import { AddMemberDetailComponent } from './add-member-detail/add-member-detail.component';

@NgModule({
  imports: [
    ReactiveFormsModule,
    SharedModule,
    ProjectTeamManagementRoutingModule
  ],
  declarations: [
    ProjectManagementComponent,
    ProjectTeamDetailComponent,
    CreateTeamComponent,
    AddMemberDetailComponent
  ],
  providers: []
})
export class ProjectTeamManagementModule { }
