// Angular
import { Component } from '@angular/core';

// Local
import { SpinnerService } from '../../services/spinner/spinner';

@Component({
  selector: 'app-spinner',
  templateUrl: './spinner.component.html',
  styleUrls: ['./spinner.component.css']
})
export class SpinnerComponent  {

  public spinner$;

  constructor(public spinnerService: SpinnerService) {
    this.spinner$ = this.spinnerService.spinner$;
  }

}
