// Angular
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Local
import { DashboardComponent } from './dashboard/dashboard.component';
import { TopStatsComponent } from './top-stats/top-stats.component';

const dashboardRoutes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'top-stats', component: TopStatsComponent }
];

@NgModule({
  imports: [RouterModule.forChild(dashboardRoutes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule {}
