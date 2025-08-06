// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Local
import { ChatComponent } from './chat/chat.component';

const chatRoutes: Routes = [
  { path: 'all', component: ChatComponent },
  { path: ':id', component: ChatComponent },
  { path: '', redirectTo: 'all', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(chatRoutes)],
  exports: [RouterModule]
})
export class ChatRoutingModule { }
