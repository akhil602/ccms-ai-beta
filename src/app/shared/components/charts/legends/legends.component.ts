import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-legends',
  templateUrl: './legends.component.html',
  styleUrls: ['./legends.component.css']
})
export class LegendsComponent {

  @Input() legends: {label: string, bgColor: string}[] = [];

}
