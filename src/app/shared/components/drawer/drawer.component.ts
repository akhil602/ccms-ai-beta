// Core
import { Component, ViewChild, Output, EventEmitter, Input } from '@angular/core';

// Third party
import { MatSidenav } from '@angular/material/sidenav';

// Local
import { UtilityService } from '../../services/utility/utility.service';

@Component({
  selector: 'app-drawer',
  templateUrl: './drawer.component.html',
  styleUrls: ['./drawer.component.scss'],
})
export class DrawerComponent {
  @Output() drawerClosed = new EventEmitter<void>();
  @ViewChild('sidenav') sidenav: MatSidenav;

  constructor(private utilityService: UtilityService) {}

  ngAfterViewInit(): void {
    this.utilityService.sideNavRef = this.sidenav;
  }

  close(): void {
    this.sidenav.close();
    this.drawerClosed.emit();
  }

  toggleDrawer(): void {
    this.utilityService.toggleDrawer();
  }
}
