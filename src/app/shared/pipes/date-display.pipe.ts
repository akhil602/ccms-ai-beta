import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
  name: 'dateDisplay'
})
export class DateDisplayPipe implements PipeTransform {
  constructor(private datePipe: DatePipe) {}
  transform(value: Date): any {
    const inputDate = new Date(value);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (inputDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (inputDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return this.datePipe.transform(value,"dd-MM-yyyy"); // Return the original date if not today or yesterday
    }
  }
}
