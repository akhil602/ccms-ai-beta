// Angular
import { Injectable } from '@angular/core';

// Third party
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';

// Local
import { SnackbarStatus } from '../../interface/enums/snackbar.enum';
import { SnackbarComponent } from '../../components/snackbar/snackbar.component';

interface SnackBarConfig {
  duration?: number;
  horizontalPosition?: MatSnackBarHorizontalPosition;
  verticalPosition?: MatSnackBarVerticalPosition;
  panelClass?: any
}
@Injectable({
  providedIn: 'root'
})
export class SnackbarService {

  constructor(
    private _snackBar: MatSnackBar
  ) { }

  openSnackBar(msg: string, config?: SnackBarConfig) {
    return this._snackBar.open(msg, '', {
      ...this.getDefaultSnackBarConfig(config)
    });
  }

  openSnackBarByTemplate(template: any, dataModel?: any, config?: SnackBarConfig) {
    return this._snackBar.openFromTemplate(template, {
      data: dataModel,
      ...this.getDefaultSnackBarConfig(config)
    });
  }

  dismissSnackBar() {
    this._snackBar.dismiss();
  }

  private getDefaultSnackBarConfig(config?: SnackBarConfig) {
    return {
      duration: config?.duration ?? 4000,
      horizontalPosition: config?.horizontalPosition ? config.horizontalPosition : 'right',
      verticalPosition: config?.verticalPosition ? config.verticalPosition : 'top',
      panelClass: ['custom-snackbar']
    }
  }

  openWithComponent(message: string, status: SnackbarStatus): void {
    this._snackBar
      .openFromComponent(SnackbarComponent, {
        data: {
          message,
          status,
        },
        duration: 4000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      })
      .instance.closeToast.subscribe(() => {
        this.dismissSnackBar();
      });
  }
}
