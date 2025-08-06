// Core
import { Injectable } from '@angular/core';

// Local
import { HttpClientService } from '../httpclient/httpclient.service';
import { ConfigurationService } from '../configuration/configuration.service';
import { CategoryAndFrameworkDetails } from '../../types/category-and-framework-details';
import { APIResponse } from 'src/app/Interfaces/APIResponse';
import { DashBoarTypeEnum } from '../../interface/enums/dashboard.enum';

@Injectable({
  providedIn: 'root'
})
export class SearchService {

  constructor(
    private httpClientService: HttpClientService,
    private configurationService: ConfigurationService,
    ) { }

  getCategoryAndFrameworkList(selectedServiceType: DashBoarTypeEnum ) {
    return this.httpClientService.fetch<CategoryAndFrameworkDetails>(`${this.configurationService.apiAddress}api/search/category-and-framework-data?serviceType=${selectedServiceType}`);
  }

  getTagsByName(searchString: string) {
    return this.httpClientService.fetch<APIResponse>(`${this.configurationService.apiAddress}api/tag/tags/${searchString}`);
  }
}
