// Angular
import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';

// Third party
import { Observable, map } from 'rxjs';

// Local
import { ITopProgramingLangPrompts } from '../../interface/chart/IStacked-bar-chart';
import { HttpClientService } from '../httpclient/httpclient.service';
import { DashBoarTypeEnum } from '../../interface/enums/dashboard.enum';
import { IDashboardRange } from '../../interface/dashboard/IDashBoard';
import { ConfigurationService } from '../configuration/configuration.service';



@Injectable({
  providedIn: 'root'
})
export class ApiClientService {

  apiAddress: string;

  constructor(private http: HttpClientService,
    private configurationService: ConfigurationService) {
      this.apiAddress = this.configurationService.apiAddress + 'api';
  }

  getTopProgramingPrompts(date:IDashboardRange, serviceType: DashBoarTypeEnum) {
    let option = new HttpParams( { fromObject: date as any});
    option = option.set('serviceType', serviceType);
    return this.http.get<ITopProgramingLangPrompts[]>(`${this.apiAddress}/Dashboard/top-programming-language-prompts`, option);
  }

  promptsNewSubmissions(serviceType: DashBoarTypeEnum): Observable<string| null> {
    return this.http.get<string>(`${this.apiAddress}/Dashboard/new-submissions`, new HttpParams().set('serviceType', serviceType));
  }

  promptsUsage(serviceType: DashBoarTypeEnum):Observable<string| null> {
    return this.http.get<string>(`${this.apiAddress}/Dashboard/prompt-usage`, new HttpParams().set('serviceType', serviceType));
  }

  promptsFlagged(serviceType: DashBoarTypeEnum) {
    return this.http.fetch<string>(`${this.apiAddress}/Dashboard/prompt-flagged`, new HttpParams().set('serviceType', serviceType));
  }

  promptsAvgAdditionalEffort(serviceType: DashBoarTypeEnum) {
    return this.http.fetch<string>(`${this.apiAddress}/Dashboard/average-additional-effort`, new HttpParams().set('serviceType', serviceType));
  }

  promptsTotalCost() {
    return this.http.fetch<string>(`${this.apiAddress}/Dashboard/total-cost`);
  }

  promptsSearchWithNoResults(serviceType: DashBoarTypeEnum) {
    return this.http.fetch<string>(`${this.apiAddress}/Dashboard/search-with-no-results`, new HttpParams().set('serviceType', serviceType));
  }
  aiEfficiency(serviceType: DashBoarTypeEnum) {
    return this.http.fetch<Observable<string>>(`${this.apiAddress}/Dashboard/get-ai-efficiency`, new HttpParams().set('serviceType', serviceType)).pipe(
      map((response: any) => {
        return response = response.data.efficiency;
      })
    );
  }

  totalPrompts(serviceType: DashBoarTypeEnum) {
    return this.http.get<string>(`${this.apiAddress}/Dashboard/total-prompt`, new HttpParams().set('serviceType', serviceType));
  }
}
