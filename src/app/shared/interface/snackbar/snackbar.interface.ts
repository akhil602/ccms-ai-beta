import { SnackbarStatus } from '../enums/snackbar.enum';

export interface SnackbarOptions {
  status: SnackbarStatus;
  message: string;
}
