// Angular
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

// Local
import { ChatMessageComponent } from './chat-message/chat-message.component';
import { ChatComponent } from './chat/chat.component';
import { PromptDetailsDrawerComponent } from './prompt-details-drawer/prompt-details-drawer.component';
import { SharedModule } from '../shared/shared.module';
import { ChatRoutingModule } from './chat-routing.module';
import { NewPromptSubmissionComponent } from './new-prompt-submission/new-prompt-submission.component';

@NgModule({
  imports: [
    ReactiveFormsModule,
    SharedModule,
    ChatRoutingModule
  ],
  declarations: [
    ChatMessageComponent,
    PromptDetailsDrawerComponent,
    ChatComponent,
  ],
  providers: []
})
export class ChatModule { }


