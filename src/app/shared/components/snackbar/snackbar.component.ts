// Core
import { Component, Inject, Output, EventEmitter } from '@angular/core';
import { MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

// Local
import { SnackbarStatus } from 'src/app/shared/interface/enums/snackbar.enum';
import { SnackbarOptions } from 'src/app/shared/interface/snackbar/snackbar.interface';

@Component({
  selector: 'app-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrls: ['./snackbar.component.css'],
})
export class SnackbarComponent {
  snackbarEnum = SnackbarStatus;

  @Output() closeToast: EventEmitter<void> = new EventEmitter<void>();

  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: SnackbarOptions) {}

  close(): void {
    this.closeToast.emit();
  }
}
