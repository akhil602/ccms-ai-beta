// Angular
import { Injectable } from '@angular/core';

// Third party
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
  })
export class SpinnerService {
    public spinner$ = new BehaviorSubject(false);

    spinnerStart() {
      this.spinner$.next(true);
    }

    spinnerTimeOut(timeOut = 100) {
      setTimeout(() => {
        this.spinner$.next(false);
      }, timeOut);
    }
}
