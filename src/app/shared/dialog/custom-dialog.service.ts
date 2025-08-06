import { Injectable } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { PopupModalDialogData } from 'src/app/core/models/popup-modal-dialog-data';

@Injectable({
  providedIn: 'root'
})
export class CustomDialogService {

  constructor(
    public matDialog: MatDialog
  ) { }

  updateConfirmationModal(data?: PopupModalDialogData, height: string = 'auto', width: string = '500px', disableClose: boolean = true, panelClass = ''): MatDialogRef<ConfirmationDialogComponent> {
    const dialogConfig = {
        disableClose: disableClose,
        height: height,
        width: width,
        data: data,
        panelClass: panelClass
    } as MatDialogConfig;
    return this.matDialog.open(ConfirmationDialogComponent, dialogConfig);
  }
}
