// Core
import { Injectable } from '@angular/core';

// Local
import { Message } from '../../../Interfaces/chat';
import { ConfigurationService } from '../configuration/configuration.service';
import { HttpClientService } from '../httpclient/httpclient.service';

// Third Party
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OpenAiService {
  private endpoint: string;

  constructor(
    private configService: ConfigurationService,
    private httpClient: HttpClientService
  ) {
    this.endpoint = this.configService.apiAddress;
  }

  getResponse(message: Message): Observable<Message> {
    return this.httpClient.get(
      `${this.endpoint}api/chat/get-ai-response?userMessage=${message.content}`
    );
  }
}
