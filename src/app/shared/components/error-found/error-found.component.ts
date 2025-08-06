import { Component,Input } from '@angular/core';

@Component({
  selector: 'error-found',
  templateUrl: './error-found.component.html',
  styleUrls: ['./error-found.component.css']
})
export class ErrorFoundComponent {
 
  @Input() ErrorIcon = "assets/images/error-notify-icon.svg" ;  
  @Input() title = 'Sorry, something went wrong!';
  @Input() discription = `We apologise for not being able to your data this time. Please try again.`;

}
