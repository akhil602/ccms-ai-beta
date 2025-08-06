// Core
import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

// Local
import { HttpClientService } from '../httpclient/httpclient.service';
import { ConfigurationService } from '../configuration/configuration.service';

@Injectable({
  providedIn: 'root',
})
export class MaskTextService {
  constructor(
    private configurationService: ConfigurationService,
    private httpClient: HttpClientService
  ) {}

  maskText(text: string): Observable<string> {
    return this.httpClient
      .getPlainTextData(
        `${this.configurationService.apiAddress}api/chat/mask-message?prompt=${text}`
      )
      .pipe(
        catchError((err: HttpErrorResponse) => {
          return throwError(() => err);
        })
      );
  }
}
