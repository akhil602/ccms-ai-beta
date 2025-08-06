// Angular
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

// Local
import { DashboardComponent } from './dashboard/dashboard.component';
import { EngineeringViewComponent } from './engineering-view/engineering-view.component';
import { TopStatsDrawerComponent } from './top-stats/top-stats-drawer/top-stats-drawer.component';
import { TopStatsComponent } from './top-stats/top-stats.component';
import { SharedModule } from '../shared/shared.module';
import { DashboardRoutingModule } from './dashboard-routing.module';

@NgModule({
  imports: [
    ReactiveFormsModule,
    SharedModule,
    DashboardRoutingModule
  ],
  declarations: [
    DashboardComponent,
    EngineeringViewComponent,
    TopStatsComponent,
    TopStatsDrawerComponent
  ],
  providers: []
})
export class DashboardModule { }
