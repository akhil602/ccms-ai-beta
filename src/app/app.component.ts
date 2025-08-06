// Angular
import { Component, OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

// Third party
import {Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnDestroy {
  title = 'EPulseAI';
  showSideNav: boolean = false;
  routerEvents: Subscription;

  constructor(private router: Router ) {
      this.setSideNavVisibilty();
  }


  ngOnDestroy(): void {
    this.routerEvents.unsubscribe();
  }
  
  private setSideNavVisibilty() {
    this.routerEvents = this.router.events.subscribe(
      (event:any)=>{
        if(event instanceof NavigationEnd){
          this.showSideNav = !(event.url === '/login' || event.url === '/');
        }
      }
    )
  }

}
