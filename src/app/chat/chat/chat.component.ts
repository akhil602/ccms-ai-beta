// core
import { Component, ViewChild, ElementRef, OnInit, OnDestroy, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Local
import { LibrarySearchResponse, Message, MessageTokenUsage } from '../../Interfaces/chat';
import { MaskTextService } from '../../shared/services/mask-text/mask-text.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatDetails, ChatHistoryDetails } from 'src/app/Interfaces/chatHistoryDetails';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { CustomDialogService } from 'src/app/shared/dialog/custom-dialog.service';
import { PreferenceType } from 'src/app/shared/interface/enums/preferanceType.enum';
import { ChatService } from 'src/app/shared/services/chat/chat-service.service';
import { UtilityService } from './../../shared/services/utility/utility.service';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent implements OnInit, OnDestroy {
  openHistory = true;
  isSearching = false;
  showSearchInfoBox = false;
  generatingResponse = false;
  isLoading = false;
  selectedLibraryPrompt: { id: number; prompt: string } | null;
  selectedLibrarySearchObj: LibrarySearchResponse | null;
  messages: Message[] = [];
  initiateChat = true;
  chatId: any;
  titleToBeUpdated: string;
  selectedPromptsTextFromChat: string;
  activeDrawer = this.chatService.activeDrawer;
  selectedServiceType = DashBoarTypeEnum.Product;

  @Input() copiedPromptText: boolean;

  chatInput = new FormGroup({
    input: new FormControl(''),
    librarySearchInput: new FormControl(''),
    searchLibraryCheckbox: new FormControl(''),
    recentChatCheckbox: new FormControl(''),
  });

  librarySearchResponse$ = this.chatService.librarySearch$;

  private unsubscribe$ = new Subject<void>();

  @ViewChild('chatSection') chatContainer: ElementRef;

  constructor(
    public chatService: ChatService,
    private utilityService: UtilityService,
    private maskingService: MaskTextService,
    private router: Router,
    private customDialogService: CustomDialogService,
    private activatedRoute: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.chatInput.get('input')?.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      if (value?.trim() === '') {
        this.selectedLibraryPrompt = null;
      }
    });
    this.activatedRoute.params.subscribe(res => {
      this.chatId = res['id'];
      if (this.chatId !== undefined && this.chatId !== AppConstants.EmptyGuidValue)
        this.getChatMessagesByChatId(this.chatId);
    });
    this.getAllChatHistory();
  }

  getAllChatHistory() {
    this.chatService.getAllChatHistory().pipe(takeUntil(this.unsubscribe$)).subscribe((result: ChatHistoryDetails[]) => {
      this.chatService.chats = result;
      if(result.length === 0){
        this.showSearchInfoBox = true;
      }
    });
  }

  onOpenHistory() {
    this.openHistory = !this.openHistory;
  }

  handleLibrarySearch(value: string): void {
    if (value.trim() === '') {
      this.isSearching = false;
      return;
    }
    this.isLoading = true;
    this.isSearching = true;
    this.selectedLibraryPrompt = null;
    this.chatService
      .getLibrarySearchResponse(value.trim())
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: LibrarySearchResponse[]) => {
          this.isLoading = false;
          this.chatService.setLibrarySearchResults(response);
        },
        error: (err) => {
          this.isLoading = false;
        },
      });
  }

  handleExitSearch(): void {
    this.isSearching = false;
    this.chatInput.get('librarySearchInput')?.patchValue('');
    this.selectedLibrarySearchObj = null;
    this.selectedLibraryPrompt = null;
    this.chatService.setLibrarySearchResults([]);
  }

  handleSearchItemClick(data: LibrarySearchResponse): void {
    const selectedPrompt = { id: data.id, prompt: data.content };
    this.selectedLibraryPrompt = selectedPrompt;
    this.chatInput.get('input')?.patchValue(data.content);
  }

  handleMoreButtonClick(data: LibrarySearchResponse, $event: Event): void {
    $event.stopPropagation();
    this.activeDrawer = 'view details';
    this.selectedLibrarySearchObj = data;
    this.toggleDrawer();
  }

  toggleDrawer(): void {
    this.utilityService.toggleDrawer();
  }

  closeDrawer() {
    this.activeDrawer = 'submit prompt';
  }

  handleSendMessage(inputVal: string): void {
    if (inputVal.trim() === '') {
      return;
    }
    this.maskingService
    .maskText(inputVal)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (maskedText) => {
          this.chatInput.get('input')?.patchValue('', { emitEvent: false });

          const tokenUsage: MessageTokenUsage = {
            completionTokens: 0,
            promptTokens: 0,
            totalTokens: 0
          };

          const newMessageObj: Message = {
            role: 'user',
            content: maskedText,
            preferenceType: PreferenceType.None,
            promptId: this.selectedLibraryPrompt ? this.selectedLibraryPrompt.id : 0,
            tokenUsage: tokenUsage
          };

          this.messages.push(newMessageObj);
          this.scrollToLastMessage();
          this.generatingResponse = true;
          this.chatService.setMessages(this.messages);
          this.handleUsageCountIncrement();
          this.generateAssistantResponse(newMessageObj);
          this.allocateNewChatTitle();
          this.selectedLibraryPrompt = null;
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  private generateAssistantResponse(newMessageObj: Message): void {
    this.chatService
      .sendMessage(newMessageObj)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((assistantResponse) => {
        this.messages = [...this.messages, assistantResponse];
        this.chatService.setMessages(this.messages);
        this.allocatePromptId();
        this.generatingResponse = false;
        this.scrollToLastMessage();
        this.saveMessage();
      });
  }

  handleUsageCountIncrement(): void {
    if (!this.selectedLibraryPrompt?.id)
      return;
    this.chatService.increasePromptUsageCount(this.selectedLibraryPrompt.id)
      .pipe(takeUntil(this.unsubscribe$)).subscribe();
  }

  handleChatEnterKey(event: Event, value: string): void {
    event.preventDefault();
    if (this.generatingResponse)
      return;
    this.showSearchInfoBox = false;
    this.handleSendMessage(value);
  }

  // Autoscroll logic: Wrapped inside timer so that it runs only after the view is updated
  private scrollToLastMessage(): void {
    setTimeout(() => {
      if (this.chatContainer.nativeElement) {
        this.chatContainer.nativeElement.scrollTop =
          this.chatContainer.nativeElement.scrollHeight;
      }
    }, 0);
  }

  public openChat(event: Event): void {
    this.initiateChat = false;
    const target = event.target as HTMLElement;
    const selectedChat = target.getAttribute('data-chat-id');
    if(!selectedChat || this.chatId === selectedChat) {
      return;
    }
    this.chatId = selectedChat;
    this.router.navigate(['/chat', this.chatId], { replaceUrl: true });
    this.getChatMessagesByChatId(this.chatId);
    this.toggleEditMode(null);
  }

  openNewChat() {
    this.router.navigate(['/chat/', AppConstants.EmptyGuidValue], {
      replaceUrl: true,
    });
    this.initiateChat = true;
    this.chatId = AppConstants.EmptyGuidValue;
    this.messages = [];
    this.chatService.setMessages(this.messages);
  }

  saveMessage() {
    if (this.chatId === undefined) {
      this.chatId = AppConstants.EmptyGuidValue;
    }
    this.chatService.saveChat(this.chatId, this.messages).pipe(takeUntil(this.unsubscribe$)).subscribe(
      (response: APIResponse) => {
        this.chatId = response.data;
        this.router.navigate(['/chat', this.chatId], { replaceUrl: true });
        this.getAllChatHistory();
      }
    );
  }
  updateChatMessage(messages:Message[]){
    this.messages =messages;
    this.saveMessage();
  }

  copyPromptMessage(message:string) {
    this.selectedPromptsTextFromChat = message;
    this.toggleDrawer();
  }

  getChatMessagesByChatId(chatId:string){
    this.chatService.getChatMessagesByChatId(chatId).pipe(takeUntil(this.unsubscribe$)).subscribe(
      (response: any) => {
        this.messages = response.data;
        this.allocatePromptId();
        this.chatService.setMessages(this.messages);
        this.showSearchInfoBox = false;
        this.scrollToLastMessage();
      }
    )
  }

  allocateNewChatTitle(){
    if (this.initiateChat) {
      const chatData = this.chatService.chats.find(element => (new Date(element.createdOn)).getDate() === (new Date()).getDate())
      if (chatData != undefined) {
        this.chatService.chats.forEach(element => {
          if ((new Date(element.createdOn)).getDate() === (new Date()).getDate()) {
            element.chats.unshift({
              title: AppConstants.DefaultChatTitle,
              chatId: AppConstants.EmptyGuidValue
            })
          }
        });
      }
      else {
        this.chatService.chats.unshift(
          {
            createdOn: (new Date()),
            chats: [
              {
                title: AppConstants.DefaultChatTitle,
                chatId: AppConstants.EmptyGuidValue
              }]
          }
        )
      }
    }
    this.initiateChat = false;
  }

  enableEdit(event: Event, chatId: string, title: string) {
    event.stopPropagation();
    this.titleToBeUpdated = title;
    this.toggleEditMode(chatId);
  }

  // This method is used to close the edit mode of other chat titles except the one which is clicked
  private toggleEditMode(chatId: string | null): void {
    this.chatService.chats.forEach((chatHistory) => {
      const { chats } = chatHistory;
      const clickedChatIndex = chats.findIndex(
        (chat) => chat.chatId === chatId
      );
      if (clickedChatIndex !== -1) {
        const clickedChat = chats[clickedChatIndex];
        clickedChat.isEdit = !clickedChat.isEdit;

        chats.forEach((chat, index) => {
          if (index !== clickedChatIndex) {
            chat.isEdit = false;
          }
        });
      } else {
        for (const element of chats) {
          element.isEdit = false;
        }
      }
    });
  }

  updatePromptTitle(data: ChatDetails) {
    this.chatService
      .updatePromptTitle(data.chatId, data.title)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response: APIResponse) => {
        if (response.isSuccess) {
          data.isEdit = !data.isEdit;
        }
      });
  }

  handleCloseEditMode(event: Event, data: ChatDetails): void {
    event.stopPropagation();
    data.isEdit = !data.isEdit;
    data.title = this.titleToBeUpdated;
  }

  deleteChat(chatId: string, chatTitle: string){
    this.customDialogService.updateConfirmationModal({
      title: 'Delete Chat',
      messageWithHTML: `This will delete the entire chat for <span class="font-bold">”${chatTitle}”.</span> Are you sure you want to proceed?`,
      actionButtonText: 'Delete',
      closeButtonText: 'Cancel',
    }).afterClosed().subscribe((dialogResponse: any) => {
      if (dialogResponse) {
        this.chatService.deleteChat(chatId).pipe(takeUntil(this.unsubscribe$)).subscribe((response: APIResponse) => {
          if (response.isSuccess) {
            this.getAllChatHistory();

            if (this.chatId === chatId) {
              this.router.navigate(['/chat'], { replaceUrl: true });
              this.chatId = AppConstants.EmptyGuidValue;
              this.initiateChat = true;

              this.messages = [];
              this.chatService.setMessages(this.messages);
            }
          }
        });
      }
    });
  }
  allocatePromptId() {
    let index = 0
    this.messages.forEach(message => {
      if (message.promptId > 0 && index + 1 < this.messages.length && message.role === 'user') {
        this.messages[index + 1].promptId = this.messages[index].promptId;
      }
      index = index + 1
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
