// Core
import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

// Local
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    let reqToForward = request;
    if (!request.url.includes('microsoft')) {
      const token = this.authService.getToken() ?? null;

      if (token) {
        const tokenVal = `Bearer ${token}`;

        reqToForward = request.clone({
          setHeaders: {
            Authorization: tokenVal,
          },
        });
      }
    }

    return next.handle(reqToForward).pipe(
      catchError((error: HttpErrorResponse) => {
        return throwError(error);
      })
    );
  }
}
