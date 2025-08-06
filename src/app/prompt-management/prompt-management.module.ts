// Angular
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

// Local
import { PromptDetailsComponent } from './prompt-details/prompt-details.component';
import { PromptManagementComponent } from './prompt-management/prompt-management.component';
import { SharedModule } from '../shared/shared.module';
import { PromptManagementRoutingModule } from './prompt-management-routing.module';

@NgModule({
  imports: [
    ReactiveFormsModule,
    SharedModule,
    PromptManagementRoutingModule
  ],
  declarations: [
    PromptManagementComponent,
    PromptDetailsComponent
  ],
  providers: []
})
export class PromptManagementModule { }


