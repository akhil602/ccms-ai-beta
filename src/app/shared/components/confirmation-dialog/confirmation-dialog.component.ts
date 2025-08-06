import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PopupModalDialogData } from 'src/app/core/models/popup-modal-dialog-data';

@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.scss']
})
export class ConfirmationDialogComponent {
 
  inputData: any;

  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public modalData: PopupModalDialogData
  ) { }

  onClose() {
    this.dialogRef.close(false);
  }

  onAction() {
    if (this.modalData.showInput) {
      this.dialogRef.close(this.inputData);
    } else {
      this.dialogRef.close(true);
    }
  }
}
