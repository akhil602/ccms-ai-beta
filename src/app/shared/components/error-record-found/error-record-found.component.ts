import { Component,Input } from '@angular/core';

@Component({
  selector: 'error-record-found',
  templateUrl: './error-record-found.component.html',
  styleUrls: ['./error-record-found.component.css']
})
export class ErrorRecordFoundComponent {
 
  @Input() image1 = "assets/images/error-msg-img1.svg" ;
  @Input() image2 = "assets/images/error-msg-img2.svg" ;
  @Input() title = 'Sorry, something went wrong!';
  @Input() discription = `We apologise for not being able to your data this time. Please try again.`;

}
