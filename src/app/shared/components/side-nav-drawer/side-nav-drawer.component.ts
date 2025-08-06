// Angular
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

// Local
import { UtilityService } from '../../services/utility/utility.service';

@Component({
  selector: 'side-nav-drawer',
  templateUrl: './side-nav-drawer.component.html',
  styleUrls: ['./side-nav-drawer.component.css']
})
export class SideNavDrawerComponent implements OnChanges {

  @Input() toggle: boolean;
  @Input() width = 350;

  @Output() toggleChange = new EventEmitter<boolean>();
  @Output() onNavClose = new EventEmitter<any>();

  constructor(private utiltiyService: UtilityService) {}

  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName) && propName === 'toggle' && !this.utiltiyService.isNullOrUndefined(this.toggle)) {
        if(this.toggle) {
          this.openNav();
        }
        else {
          this.closeNav();
        }
        break;
      }
    }
  }

  openNav() {
    const getWrapperDiv = document.querySelector("#side-drawer-wrapper") as any;
    const getSideBarDiv = document.querySelector(".sidenav") as any;
    getWrapperDiv.style.width = '100%';
    getSideBarDiv.style.width = this.width + '%';
    getSideBarDiv.style.padding = '30px';
  }

  closeNav() {
    const getWrapperDiv = document.querySelector("#side-drawer-wrapper") as any;
    const getSideBarDiv = document.querySelector(".sidenav") as any;
    getWrapperDiv.style.width = '0';
    getSideBarDiv.style.width = '0';
    getSideBarDiv.style.padding = '0';
    setTimeout(() => {
      this.onNavClose.emit();
    }, 100);
  }

}
