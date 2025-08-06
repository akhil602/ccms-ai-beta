// Angular
import { Injectable } from '@angular/core';

// Local
import { environment } from '../../../../environments/environment';

interface IServerConfiguration {
  apiAddress: string;
}
@Injectable({
  providedIn: 'root',
})
export class ConfigurationService {
  private configuration: IServerConfiguration;

  loadConfig() {
    this.configuration = {
      apiAddress: environment.apiAddress,
    };
  }

  get apiAddress() {
    return this.configuration.apiAddress;
  }
}
