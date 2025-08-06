// Angular
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

// Third party
import { Observable } from 'rxjs';
import { map, publishReplay, refCount } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HttpClientService {
  constructor(private http: HttpClient) {}

  get<Type>(url: string, httpParams?: HttpParams): Observable<Type> {
    return this.http.get<Type>(url, { params: httpParams });
  }

  /**
   * Constructs a `FETCH/GET` request that interprets the body as a JSON object and returns
   * the response body in a given type.
   *
   * @param url     The endpoint URL.
   * @param options The HTTP options to send with the request.
   *
   * @return An `Observable` of the `HttpResponse`, with a response body in the requested type.
   */
  fetch<T>(url: string, httpParams?: HttpParams): Observable<T> {
    return this.http.get<T>(url, {  params: httpParams }).pipe(
      map(data => data),
      publishReplay(1),
      refCount()
    );
  }

  getBlobData(url: string, isGetRequest: boolean, httpParams?: HttpParams, data?: any ): Observable<any> {
      if (isGetRequest) {
          return this.http.get<any>(url, {responseType: 'blob' as 'json', params: httpParams });
      }
      return this.http.post<any>(url, data , {responseType: 'blob' as 'json', params: httpParams });
  }

  getBlobDataWithoutHeaders(url: string) {
    return this.http.get<Blob>(url, {
      observe: 'response', responseType: 'blob' as 'json',
    });
  }

  getBlobDataWithHeaders(url: string, isGetRequest: boolean, httpParams?: HttpParams, data?: any ) {
    if (isGetRequest) {
      return this.http.get<any>(url, {observe: 'response', responseType: 'blob' as 'json',
              params: httpParams });
    }
    return this.http.post<any>(url, data , {observe: 'response', responseType: 'blob' as 'json',
              params: httpParams });
  }

  put<T>(url: string, data: any): Observable<T> {
      const body = JSON.stringify(data);
      return this.http.put<T>(url, body, { headers: this.setupHeaders() });
  }

  delete(url: string): Observable<any> {
      return this.http.delete<any>(url, {  });
  }

  post<T>(url: string, data: any, httpParams?: HttpParams): Observable<T> {
    const body = JSON.stringify(data);
    return this.http.post<T>(url, body, { params: httpParams, headers: this.setupHeaders() });
  }

  private setupHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    headers = headers.set('Content-Type', 'application/json');
    return headers;
  }

  /* Fetch Data of plain text type only */
  getPlainTextData(url: string): Observable<string> {
    return this.http.get(url, { responseType: 'text' })
  }
}
