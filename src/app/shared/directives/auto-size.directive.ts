// Angular
import { ElementRef, HostListener, Directive, AfterContentChecked } from '@angular/core';

@Directive({
    selector: 'textarea[textAreaAutoSize]'
})

export class TextAreaResizeDirective implements AfterContentChecked {
 @HostListener('input',['$event.target'])
  onInput(): void {
    this.autoResize();
  }
  constructor(public element: ElementRef){
  }

  ngAfterContentChecked(): void{
    this.autoResize();
  }
  autoResize(): void{
    this.element.nativeElement.style.overflow = 'hidden';
    this.element.nativeElement.style.height = 'auto';
    this.element.nativeElement.style.height = this.element.nativeElement.scrollHeight + "px";
  }
}
