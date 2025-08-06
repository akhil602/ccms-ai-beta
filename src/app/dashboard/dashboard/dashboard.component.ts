import * as moment from 'moment';
import { AfterViewInit, Component } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { DashBoarTypeEnum } from 'src/app/shared/interface/enums/dashboard.enum';
import { DashboardService } from 'src/app/shared/services/dashboard/dashboard.service';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MatDateFormats,
} from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { PromptService } from 'src/app/shared/services/prompt/prompt.service';

const CUSTOM_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: 'YYYY-MM-D',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMMM Y',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM Y',
  },
};
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: CUSTOM_DATE_FORMATS },
    { provide: DateAdapter, useClass: MomentDateAdapter },
  ],
})
export class DashboardComponent implements AfterViewInit {
  // district [] = ;
  constructor(
    private utilityService: UtilityService,
    private _dashboardService: DashboardService,
    private promptService: PromptService
  ) { }
  public dashBoardType = this.utilityService.getEnumKeys(DashBoarTypeEnum);
  public selectedDashBoardType: any = DashBoarTypeEnum.Dev;
  private tempDate = new Date().setMonth(new Date().getMonth() - 1);
  public range = new FormGroup({
    start: new FormControl(new Date(this.tempDate)),
    end: new FormControl(new Date()),
  });
  /**
   * updateBuildType
  value : void  */
  public updateBuildType(value: string): void {
    this.selectedDashBoardType = DashBoarTypeEnum[value as any];
    this.promptService.serviceType = this.selectedDashBoardType;
    this._dashboardService.serviceType = this.selectedDashBoardType;
    this._dashboardService.isDashBoardSelectionChange.next(
      this.selectedDashBoardType
    );
  }

  setDashboardData() {
    if (this.utilityService.isNullOrUndefined(this.promptService.serviceType)) {
      this.selectedDashBoardType = DashBoarTypeEnum.Dev;
    } else {
      this.selectedDashBoardType = this.promptService.serviceType;
    }
  }

  ngAfterViewInit() {
    this.range.valueChanges.pipe(debounceTime(200)).subscribe((event) => {
      if (event.start && event.end) {
        this._dashboardService.dateRange.startDate = moment(
          this.range.value.start
        ).format('YYYY-MM-D');
        this._dashboardService.dateRange.endDate = moment(
          this.range.value.end
        ).format('YYYY-MM-D');
        this._dashboardService.isDashBoardSelectionChange.next(
          this.selectedDashBoardType
        );
      }
    });
  }
}
