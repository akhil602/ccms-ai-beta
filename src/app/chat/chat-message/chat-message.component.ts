// Core
import { Component, Input, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

// Local
import { PreferenceType } from 'src/app/shared/interface/enums/preferanceType.enum';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { SnackbarService } from 'src/app/shared/services/snackbar/snackbar.service';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';
import { environment } from 'src/environments/environment';
import { Message } from 'src/app/Interfaces/chat';
import { ChatService } from 'src/app/shared/services/chat/chat-service.service';
import { AuthService } from 'src/app/shared/services/auth/auth.service';

@Component({
  selector: 'app-chat-message',
  templateUrl: './chat-message.component.html',
  styleUrls: ['./chat-message.component.scss'],
})
export class ChatMessageComponent implements OnInit, OnDestroy {
  @Input() expandChat: boolean;
  @Input() generatingResponse: boolean;

  @Output() editPromptMessage = new EventEmitter<string>();
  @Output() updateChatMessage = new EventEmitter<Message[]>();
  @Output() copiedPromptMessage = new EventEmitter<string>();

  messages: Message[] = [];
  messageToBeUpdated: string;
  userNameStr: string;
  copiedPromptText = '';

  constructor(private chatService: ChatService,
    private promptService: PromptService,
    private snackbarService: SnackbarService,
    private authService: AuthService) {}

  chatMessages$ = this.chatService.messages$;

  chatMessageSub$: Subscription;

  ngOnInit(): void {
    this.chatMessageSub$ = this.chatService.messages$.subscribe((data) => {
      this.messages = data;
    });
    this.userNameStr = this.authService.getLocalStorageValue('username') ?? environment.profileName;
  }

  editMessage(message: Message, index: number): void {
    this.messageToBeUpdated = message.content;
    message.isEdit = !message.isEdit;
    this.toggleEditMode(index);
  }

  getPromptText(message: Message, index: number) {
    this.copiedPromptText = message.content;
    this.copiedPromptMessage.emit(message.content);
  }

  sendMessage(message: Message): void {
    this.editPromptMessage.emit(message.content);
    message.content = this.messageToBeUpdated;
    message.isEdit = !message.isEdit;
  }

  handleEditPromptEnterKey($event: Event, message: Message): void {
    $event.preventDefault();
    this.sendMessage(message);
  }

  onCopyClicked(copiedText: string) {
    navigator.clipboard.writeText(copiedText);
  }

  toggleEditMode(index: number): void {
    for (let i = 0; i < this.messages.length; i++) {
      if (i !== index && this.messages[i].role === 'user') {
        this.messages[i].isEdit = false;
      }
    }
  }

  updatePreferenceType(message:Message,preferanceType:PreferenceType)
  {
    message.preferenceType = preferanceType;
    const indexId=this.messages.findIndex(data=>data.content == message.content)-1;
    if(this.messages[indexId].role === 'user')
    {
      this.promptService.savePromptResponsePreference(preferanceType, this.messages[indexId].promptId).subscribe({
        next: (response: APIResponse) => {
          if (response.isSuccess === true) {
            this.updateChatMessage.emit(this.messages);
          }
        },
        error: (err) => {
          this.snackbarService.openWithComponent(AppConstants.FeedbackToastMsg.error, SnackbarStatus.ERROR)
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.chatMessageSub$.unsubscribe();
  }
}
