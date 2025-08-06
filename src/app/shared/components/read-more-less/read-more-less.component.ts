// Angular
import { AfterViewInit, Component, ElementRef, Input, OnInit } from '@angular/core';

@Component({
  selector: 'read-more-less',
  templateUrl: './read-more-less.component.html',
  styleUrls: ['./read-more-less.component.css']
})
export class ReadMoreLessComponent implements AfterViewInit, OnInit {

  //the text that need to be put in the container
  @Input() text: string;

  //maximum height of the container
  @Input() maxHeight: number = 10;

  //set these to false to get the height of the expended container
  public isCollapsed: boolean = false;
  public isCollapsable: boolean = false;

  constructor(private elementRef: ElementRef) {
  }

  ngOnInit(): void {
  }

   ngAfterViewInit() {
    setTimeout(() => {
      let currentHeight = this.elementRef.nativeElement.getElementsByTagName('div')[0].offsetHeight;
     //collapsable only if the contents make container exceed the max height
      if (currentHeight > this.maxHeight) {
          this.isCollapsed = true;
          this.isCollapsable = true;
      }

    }, 0);
   }

}
