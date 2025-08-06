// Core
import { Injectable } from '@angular/core';
import { Observable, Subject, catchError, throwError, map } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

// Local
import {
  LibrarySearchResponse,
  Message,
} from '../../../Interfaces/chat';
import { HttpClientService } from '../../../shared/services/httpclient/httpclient.service';
import { ConfigurationService } from '../../../shared/services/configuration/configuration.service';
import { OpenAiService } from '../../../shared/services/open-ai/open-ai.service';
import { ChatHistoryDetails } from 'src/app/Interfaces/chatHistoryDetails';
import { APIResponse } from 'src/app/Interfaces/APIResponse';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private productServiceType = 2;
  activeDrawer = 'submit prompt';
  selectedPromptsTextFromChat: string;

  private librarySearchResultsSubject = new Subject<LibrarySearchResponse[]>();
  private messagesSubject = new Subject<Message[]>();

  public librarySearch$ = this.librarySearchResultsSubject.asObservable();
  public messages$ = this.messagesSubject.asObservable();
  chats: ChatHistoryDetails[] = [];

  constructor(
    private configService: ConfigurationService,
    private httpClient: HttpClientService,
    private openAiService: OpenAiService
  ) {}

  public getLibrarySearchResponse(
    payload: string
  ): Observable<LibrarySearchResponse[]> {
    return this.httpClient
      .fetch<LibrarySearchResponse[]>(
        `${this.configService.apiAddress}api/search/search-prompt?keyword=${payload}&serviceType=${this.productServiceType}`
      )
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  public setLibrarySearchResults(response: LibrarySearchResponse[]): void {
    this.librarySearchResultsSubject.next(response);
  }

  public sendMessage(message: Message): Observable<Message> {
    return this.openAiService.getResponse(message);
  }

  public setMessages(messages: Message[]): void {
    this.messagesSubject.next(messages);
  }

  public increasePromptUsageCount(id: number): Observable<boolean> {
    return this.httpClient
      .put(
        `${this.configService.apiAddress}api/prompt/update-prompt-usage-count?promptId=${id}`,
        {}
      )
      .pipe(
        map(() => true),
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }

  public getAllChatHistory()
  {
    return this.httpClient.get<ChatHistoryDetails[]>(`${this.configService.apiAddress}api/chat/chat-history/all`)
    .pipe(
      catchError((err: HttpErrorResponse) => {
        return throwError(() => err);
      })
    );
  }

  public saveChat(chatId:string, messages:Message[]){
    return this.httpClient.post<APIResponse>(`${this.configService.apiAddress}api/chat/save-chat/${chatId}`, messages)
    .pipe(
      catchError((err: HttpErrorResponse) => {
        return throwError(() => err);
      })
    );
  }

  public getChatMessagesByChatId(chatId:string){
    return this.httpClient.get<any>(`${this.configService.apiAddress}api/chat/chat-history/${chatId}`)
    .pipe(
      catchError((err: HttpErrorResponse) => {
        return throwError(() => err);
      })
    );
  }

  public updatePromptTitle(chatId:string,chatTitle:string){
    return this.httpClient.put<APIResponse>(`${this.configService.apiAddress}api/chat/update-chat-title/${chatId}/${chatTitle}`,null)
    .pipe(
      catchError((err: HttpErrorResponse) => {
        return throwError(() => err);
      })
    );
  }

  public deleteChat(chatId: string){
    return this.httpClient.delete(`${this.configService.apiAddress}api/chat/delete-chat/${chatId}`)
    .pipe(
      catchError((err: HttpErrorResponse) => {
        return throwError(() => err);
      })
    );
  }
}
