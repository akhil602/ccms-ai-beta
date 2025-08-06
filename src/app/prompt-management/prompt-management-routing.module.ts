// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Local
import { PromptManagementComponent } from './prompt-management/prompt-management.component';

const promptManagementRoutes: Routes = [
  { path: '', component: PromptManagementComponent }
];

@NgModule({
  imports: [RouterModule.forChild(promptManagementRoutes)],
  exports: [RouterModule]
})
export class PromptManagementRoutingModule { }
