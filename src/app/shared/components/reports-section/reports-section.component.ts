// Angular
import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

// third party
import { Observable } from 'rxjs/internal/Observable';

// Local
import { UtilityService } from '../../services/utility/utility.service';
import { PromptService } from '../../services/prompt/prompt.service';
import { DashboardService } from '../../services/dashboard/dashboard.service';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-reports-section',
  templateUrl: './reports-section.component.html',
  styleUrls: ['./reports-section.component.css']
})
export class ReportsSectionComponent {

  isError = false;
  value: any;

  @Input() report: {
    title: string,
    route?: string,
    tab?: string;
    value: Observable<string | null>,
    data?: any
  };

  constructor(
    private router: Router,
    private utilityService: UtilityService,
    private promptService: PromptService,
    private dashboardService: DashboardService,
    // private userService: UserService
  ) {
  }

  // Roles = this.userService.allRolesEnum;
  navigateToParticularPage(val: any, tab: any, data: any) {
    // if (!this.navigationAllowed(val)) {
    //   return;
    // }
    if (!this.utilityService.isEmptyOrUndefined(val)) {
      if (val === 'dashboard/top-stats') {
        this.dashboardService.topStatsType = data;
      } else {
        this.promptService.tabName = tab;
      }
      this.router.navigate([`/${val}`]);
    }
  }

  // navigationAllowed(val: string): boolean {
  // const userRole = this.userService.userRole[0];
  // const isContributorOrProjectLeader =
  // userRole === this.Roles.CONTRIBUTOR || userRole === this.Roles.PROJECT_LEADER;

  // const isExcluded = val === "prompt"

  // return !(isContributorOrProjectLeader && isExcluded);
  // }

  ngOnChanges() {
    this.report.value.subscribe({
      next: (res: any) => {
        this.value = res;
      },
      error: (e: any) => {
        this.isError = true;
      },
    });
  }

  getReportValue(reportTitle: string, reportValue: any) {
    if (reportValue > 0) {
      if (reportTitle === 'Av. Additional Effort')
        return `${reportValue} min`;
      else if (reportTitle === 'Av. Efficiency')
        return `${reportValue} %`
      else if (reportTitle === 'Total Cost') {
        if (reportValue >= 1000000000)
          return `$${(reportValue / 1000000000).toFixed(2)}B`; // Display in billions
        else if (reportValue >= 1000000)
          return `$${(reportValue / 1000000).toFixed(2)}M`; // Display in millions
        else if (reportValue >= 1000)
          return `$${(reportValue / 1000).toFixed(2)}K`; // Display in thousands

        return `$${reportValue.toFixed(2)}`;
      }
      return `${reportValue}`;
    } else if (reportValue) {
      if (reportTitle === 'Av. Efficiency') {
        return `${reportValue} min`;
      }
      return `${reportValue} min`;
    }
    return 0;
  }
}

