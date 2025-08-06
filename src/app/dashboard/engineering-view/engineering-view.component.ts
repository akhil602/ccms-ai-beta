// Angular
import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

// Third party
import { Chart, ArcElement, Tooltip, Legend, registerables, ChartConfiguration } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Local
import { IChartDataSetConfig } from 'src/app/shared/interface/chart/EpluseChatConfig';
import { IContributor } from 'src/app/shared/interface/chart/IContributor';
import { ITopProgramingLangPrompts } from 'src/app/shared/interface/chart/IStacked-bar-chart';
import { ITopPrompts } from 'src/app/shared/interface/chart/ITopPrompts';
import { IServiceRequestParams } from 'src/app/shared/interface/dashboard/ServiceMetricParams';
import {
  ContributorMetricTypeEnum, DashBoarTypeEnum,
  PromptMetricTypeEnum, TopStatsTypeEnum, TopTeamsMetricTypeEnum, TrendsGraphLabel
} from 'src/app/shared/interface/enums/dashboard.enum';
import { HeaderFieldType, IColumnHeader } from 'src/app/shared/interface/table/column-header';
import { ApiClientService } from 'src/app/shared/services/api/api-client.service';
import { DashboardService } from 'src/app/shared/services/dashboard/dashboard.service';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { PagedResult } from 'src/app/core/classes/paged-result';
import { ITopTeams } from 'src/app/shared/interface/chart/ITopTeams';
import { SortDirection } from 'src/app/shared/interface/table/data-model';
import { UserService } from 'src/app/shared/services/user/user.service';

interface Report {
  title: string;
  route?: string;
  tab?: string;
  value: Observable<string | null>;
  data?: any;
};
@Component({
  selector: 'app-engineering-view',
  templateUrl: './engineering-view.component.html',
  styleUrls: ['./engineering-view.component.css'],
})
export class EngineeringViewComponent implements OnInit, AfterViewInit {

  dashBoarTypeEnum = DashBoarTypeEnum;
  @Input() dashBoardType: DashBoarTypeEnum;

  public allMatricTypes = this.utilityService.getEnumKeys(PromptMetricTypeEnum);
  public matricType: any = PromptMetricTypeEnum['Frequency of Use'];

  public topContributerMetricType: any = ContributorMetricTypeEnum.Submitted;
  public allTopContributerMetricType = this.utilityService.getEnumKeys(ContributorMetricTypeEnum);

  public topTeamByMetricType: any = TopTeamsMetricTypeEnum['# of Users Using Prompts'];
  public alltopTeamByMetricTypes = this.utilityService.getEnumKeys(TopTeamsMetricTypeEnum);

  public topPrompts: PagedResult<ITopPrompts>;
  public reports: { title: string; value: Observable<string | null>; route?: string, tab?: string, data?: any }[];
  contributors: IContributor[] = [];
  teamsData: PagedResult<ITopTeams>;
  teamsColumns: IColumnHeader[] = [];
  trendChartConfig: {
    barDataSet: IChartDataSetConfig<number>;
    lineDataSet: IChartDataSetConfig<number>;
  };
  stackedChartConfig: IChartDataSetConfig<number>[] = [];
  keywordSearchedDataSets: IChartDataSetConfig<{ label: string, value: number }>[] = [];
  isTopTeamDataLoaded = false;
  isTopTeamDataErrorOccur = false;
  isTopContributorDataLoaded = false;
  isTopKeyWordDataLoaded = false;
  isTopKeyWordErrorOccur = false;
  isTopPromptsDataLoaded = false;
  isTopPromptErrorOccurr = false;
  istopContributorErrorOccurr = false;
  isProgramingLangDataLoaded = false;
  isProgramingLangErrorOccur = false;
  isProgramingLangPromptsErrorOccur = false;
  isProgramingLangPromptsDataLoaded = false;
  isBugTrendDataLoaded = false;
  isBugTrendErrorOccur = false;
  trendLabels: string[];
  stackedLabels: string[] = [];
  topStatsType = TopStatsTypeEnum;
  promptChartConfig: { barDataSet: IChartDataSetConfig<number> };
  promptLabels: string[];
  programingLangData: ITopProgramingLangPrompts[]
  programingLangPromptsData: any[];
  topSearchkeywords: { usageCount: number, name: string }[];

  // Donut Starts here
  chart: Chart<'doughnut', number[], string>;

  // Line comparison Starts here
  @ViewChild('lineCanvas') lineCanvas!: ElementRef;

  // bar Starts here

  labels: string[] = ['Thana Bah', 'Thana Berhan', 'Thana Jaitpur', 'Thana Chitrahat', 'Thana Fatehabad'];

  dataSets: IChartDataSetConfig<number>[] = [
    {
      label: 'Resolved Cases',
      data: [10, 20, 15, 25, 18],
      backgroundColor: '#8D99FF',
      hoverBackgroundColor: '#533aed'
    },
    {
      label: 'Pending Cases',
      data: [5, 10, 8, 12, 6],
      backgroundColor: '#D5D2ED',
      hoverBackgroundColor: '#C5C2ED'
    }
  ];
  // bar ends here

  constructor(
    private _apiClientService: ApiClientService,
    private dashBoardService: DashboardService,
    private utilityService: UtilityService,
    private router: Router,
    // private userService: UserService
  ) {
    Chart.register(ArcElement, Tooltip, Legend, ChartDataLabels, ...registerables);
  }

  // Roles = this.userService.allRolesEnum;
  ngOnInit(): void {

    this.contributors = [
      { name: 'Inspector Singh', value: 45, imageSrc: '' },
      { name: 'Inspector Gupta', value: 90, imageSrc: '' },
      { name: 'Inspector Sharma', value: 38, imageSrc: '' },
      { name: 'Inspector Kumar', value: 44, imageSrc: '' },
    ];

    this.promptChartConfig = {
      barDataSet: {
        data: [92, 85, 75, 68, 60, 60, 55, 50, 45, 40],
        label: 'User Stories',

      },
    };

    this.promptLabels = [
      'Forgot Password',
      'Create Patient Summary',
      'Get Patient Medical List',
      'Boostrap Setup Conficuration',
      'Get Provider List',
      'Get Secure Patient List',
      'Get User Eligibility Information',
      'Get NPI List',
      'Serch ICD Code',
      'Login with Email and Password',
    ];

    this.setTeamData();
    this.getBugTrendsData();
    this.setContributorData();
    this.updateReports();
    this.initProgPromts();
    this.initProgPromtsForProgressBar();
    this.getTopPrompts();
    this.setTopKeywords();
    this.dashBoardService.isDashBoardSelectionChange.asObservable().subscribe((data) => {
      this.dashBoardType = data as DashBoarTypeEnum;
      this.updateReports();
      this.getTopPrompts();
      this.setContributorData();
      this.setTeamData();
      this.setTopKeywords();
      this.initProgPromts();
      this.initProgPromtsForProgressBar();
      this.getBugTrendsData();
    })

  }

  @ViewChild('pieCanvas') pieCanvas!: ElementRef;
  pieChart: Chart<'pie', number[], string>;

  ngAfterViewInit() {
    this.createPieChart();
    this.createLineChart();
  }

  createLineChart(): void {
    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
          {
            label: 'FIRs Registered',
            data: [60, 80, 100, 120, 90, 70, 120],
            fill: false,
            borderColor: '#36A2EB',
            backgroundColor: '#36A2EB',
            tension: 0.4
          },
          {
            label: 'Investigations Completed',
            data: [20, 40, 70, 90, 25, 20, 65],
            fill: false,
            borderColor: '#FF6384',
            backgroundColor: '#FF6384',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
          },
          tooltip: {
            mode: 'index',
            intersect: false,
          }
        },
        interaction: {
          mode: 'nearest',
          axis: 'x',
          intersect: false
        },
        scales: {
          x: {
            display: true,
            title: {
              display: true,
              text: 'Month'
            }
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'Count'
            },
            beginAtZero: true
          }
        }
      }
    };

    new Chart(this.lineCanvas.nativeElement, config);
  }

  createPieChart(): void {
    const chartConfig: ChartConfiguration<'pie'> = {
      type: 'pie',
      data: {
        labels: ['Financial Fraud', 'Harassment', 'Cyber Crime', 'UPI Scam'],
        datasets: [
          {
            label: ' No of Cases',
            data: [300, 50, 100, 75],
            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
            hoverOffset: 8
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
          }
        }
      }
    };

    new Chart(this.pieCanvas.nativeElement, chartConfig);
  }


  public values = new Array(5);
  public updateTopContributer(selection: string): void {
    this.topContributerMetricType = ContributorMetricTypeEnum[selection as any];
    this.setContributorData();

  }
  public selectTopTeamBy(selection: string): void {
    this.topTeamByMetricType = TopTeamsMetricTypeEnum[selection as any];
    this.setTeamData();

  }
  public updateTopPrompts(selection: string): void {
    this.matricType = PromptMetricTypeEnum[selection as any];
    this.getTopPrompts();
  }

  navigateToTopStatsPage(statsType: TopStatsTypeEnum): void {
    this.dashBoardService.topStatsType = statsType;
    this.router.navigate(['dashboard/top-stats']);
  }

  getProgramingLanguage() {
    const promptUsageStackData: number[] = [];
    const totalPromptStackData: number[] = [];

    this.programingLangData.sort((a, b) => {
      if (a.name < b.name) {
        return -1;
      }
      if (a.name > b.name) {
        return 1;
      }
      return 0;
    });

    this.stackedLabels = [];
    this.programingLangData.forEach(x => {
      this.stackedLabels.push(x.name);
      promptUsageStackData.push(x.promptUsageCount);
      totalPromptStackData.push(x.totalPromptCount);
    });

    return [{
      backgroundColor: '#8D99FF',
      hoverBackgroundColor: '#533aed',
      label: 'Prompts Used',
      data: promptUsageStackData,
    }, {
      backgroundColor: '#D5D2ED',
      hoverBackgroundColor: '#D5D2ED',
      label: 'Total # of Prompts',
      data: totalPromptStackData,
    }];

  }

  private getTopPrompts() {
    this.isTopPromptsDataLoaded = false;
    const params: IServiceRequestParams = {
      startDate: new Date(this.dashBoardService.dateRange.startDate),
      endDate: new Date(this.dashBoardService.dateRange.endDate),
      metricType: this.matricType,
      serviceType: this.dashBoardType,
      maxCount: 10,
      filterParamter: {
        pageNumber: 1,
        pageSize: 10,
        sortField: this.matricType === PromptMetricTypeEnum['Frequency of Use'] ? 'usageCount' : 'lastUsedDate',
        sortOrder: SortDirection.Descending
      }
    };
    this.dashBoardService.getTopPrompts(params).subscribe({
      next: (response) => {
        this.topPrompts = response;
        this.isTopPromptsDataLoaded = true;
      },
      error: (e) => {
        this.isTopPromptErrorOccurr = true;
        console.error(e);
        this.isTopPromptsDataLoaded = true;
      },
    });
  }

  private updateReports(): void {
    this.reports = [
      {
        title: "Total Active Cases",
        route: 'prompt',
        tab: 'All',
        value: this._apiClientService.totalPrompts(this.dashBoardType)
      },
      {
        title: "New Cases",
        route: 'prompt',
        tab: 'Used',
        value: this._apiClientService.promptsUsage(this.dashBoardType)
      },
      {
        title: "Cases Resolved",
        route: 'prompt',
        tab: 'New Submissions',
        value: this._apiClientService.promptsNewSubmissions(this.dashBoardType)
      },
      {
        title: "Delayed Cases",
        route: 'prompt',
        tab: 'Flagged',
        value: this._apiClientService.promptsFlagged(this.dashBoardType)
      },
      {
        title: "Avg Resolution Time",
        value: this._apiClientService.promptsAvgAdditionalEffort(this.dashBoardType)
      },
      {
        title: "Auto Alerts Sent",
        value: this._apiClientService.aiEfficiency(this.dashBoardType)
      },
      // {
      //   title: "Total Cost",
      //   route: 'dashboard/top-stats',
      //   data: TopStatsTypeEnum.TotalCost,
      //   value: this._apiClientService.promptsTotalCost()
      // },
      // {
      //   title: "Search With No Results",
      //   route: 'dashboard/top-stats',
      //   data: TopStatsTypeEnum.SearchWithNoResults,
      //   value: this._apiClientService.promptsSearchWithNoResults(this.dashBoardType)
      // }
    ];

    if (this.dashBoardType === DashBoarTypeEnum.Product) {
      this.reports = this.reports.filter(x => x.title !== 'Av. Additional Effort');
    }

    if (this.dashBoardType !== DashBoarTypeEnum.Product) {
      this.reports = this.reports.filter(x => x.title !== 'Total Cost');
    }

  }

  private setTopKeywords() {
    const startDate = new Date(this.dashBoardService.dateRange.startDate);
    const endDate = new Date(this.dashBoardService.dateRange.endDate);

    this.isTopKeyWordDataLoaded = false;
    this.dashBoardService.getTopKeywordsSearched(startDate, endDate, this.dashBoardType).subscribe((response) => {
      const dict: any = {};

      let colorset: any[] = [
        {
          borderColor: '#b5bbfe',
          backgroundColor: '#D5D2ED',
        },
        {
          borderColor: '#63ccb9',
          backgroundColor: '#d9f4ef',
        },
        {
          borderColor: '#fe97a6',
          backgroundColor: '#ffdce7',
        },
        {
          borderColor: '#fe17a6',
          backgroundColor: '#f3dce7',
        }
      ];
      let count = 0;

      this.keywordSearchedDataSets = [];
      const randomNumber = (min: number, max: number) => {
        return Math.floor(Math.random() * (max - min) + min);
      };

      this.topSearchkeywords = response.slice(0, 10).map(x => {
        return {
          usageCount: x.searchCount,
          name: x.keyword
        }
      });
      // response.forEach(x => {
      //   if (dict[x.category]) {
      //       const index = this.keywordSearchedDataSets.findIndex(k => k.label === x.category);
      //       this.keywordSearchedDataSets[index].data.push({
      //         label: x.keyword,
      //         value: x.searchCount
      //       });
      //   } else {
      //     this.keywordSearchedDataSets.push({
      //       label: x.category,
      //       data: [
      //         {
      //           label: x.keyword,
      //           value: x.searchCount
      //         }
      //       ],
      //       ...colorset[count++]
      //     });
      //     dict[x.category] = true;
      //   }
      // });
      this.isTopKeyWordDataLoaded = true;
    }, error => {
      console.error(error);
      this.isTopKeyWordDataLoaded = true;
      this.isTopKeyWordErrorOccur = true;
    });
  }
  private initProgPromts(): void {
    this._apiClientService.getTopProgramingPrompts(this.dashBoardService.dateRange, this.dashBoardType).subscribe({
      next: (response) => {
        this.programingLangData = response;
        this.isProgramingLangDataLoaded = true;
      },
      error: (e) => {
        console.error(e);
        this.isProgramingLangDataLoaded = true;
        this.isProgramingLangErrorOccur = true;
      }
    });
  }
  private initProgPromtsForProgressBar(): void {
    this.isProgramingLangPromptsDataLoaded = false;
    this._apiClientService.getTopProgramingPrompts(this.dashBoardService.dateRange, this.dashBoardType).subscribe({
      next: (response) => {
        response.sort((a, b) => b.promptUsageCount - a.promptUsageCount);
        this.programingLangPromptsData = response.map(x => {
          return {
            name: x.name,
            usageCount: x.promptUsageCount
          }
        });
        this.isProgramingLangPromptsDataLoaded = true;
      },
      error: (e) => {
        console.error(e);
        this.isProgramingLangPromptsErrorOccur = true;
        this.isProgramingLangPromptsDataLoaded = true;
      }
    });

  }
  private setTeamData() {
    this.isTopTeamDataLoaded = false;
    this.teamsColumns = [
      {
        headerData: {
          field: 'projectName',
          header: 'Project Team',
          fieldType: HeaderFieldType.Alink
        },
        width: 100,
      },
      {
        headerData: {
          field: 'memberCount',
          header: '# of Users Using Prompts',
          fieldType: HeaderFieldType.Text
        },
        width: 100,
      },
      {
        headerData: {
          field: 'memberPromptUsageCount',
          header: '# of Times Used',
          fieldType: HeaderFieldType.Text
        },
        width: 100,
      }
    ];
    const params: IServiceRequestParams = {
      startDate: new Date(this.dashBoardService.dateRange.startDate),
      endDate: new Date(this.dashBoardService.dateRange.endDate),
      metricType: this.topTeamByMetricType,
      serviceType: this.dashBoardType,
      maxCount: 5,
      filterParamter: {
        pageNumber: 1,
        pageSize: 5,
        sortField: this.topTeamByMetricType === TopTeamsMetricTypeEnum['# of Users Using Prompts'] ? 'memberCount' : 'memberPromptUsageCount',
        sortOrder: SortDirection.Descending
      }
    };
    this.dashBoardService.getTopTeams(params).subscribe((response) => {
      this.teamsData = response;
      this.isTopTeamDataLoaded = true;
    }, error => {
      this.isTopTeamDataLoaded = true;
      this.isTopTeamDataErrorOccur = true;
      console.error(error);
    });
  }

  private setContributorData() {
    this.isTopContributorDataLoaded = false;

    const getSortField = (type: ContributorMetricTypeEnum) => {
      switch (type) {
        case ContributorMetricTypeEnum.Submitted:
          return 'promptSubmissionCount'
        case ContributorMetricTypeEnum.Flagged:
          return 'promptFlagCount';
        default:
          return 'promptUsageCount';
      }
    }

    const params: IServiceRequestParams = {
      startDate: new Date(this.dashBoardService.dateRange.startDate),
      endDate: new Date(this.dashBoardService.dateRange.endDate),
      metricType: this.topContributerMetricType,
      serviceType: this.dashBoardType,
      maxCount: 5,
      filterParamter: {
        pageNumber: 1,
        pageSize: 5,
        sortField: getSortField(this.topContributerMetricType),
        sortOrder: SortDirection.Descending
      }
    };
    this.dashBoardService.getTopContributors(params).subscribe({
      next: (response: any) => {
        const getSortFieldValue = (type: ContributorMetricTypeEnum, x: any) => {
          switch (type) {
            case ContributorMetricTypeEnum.Submitted:
              return x.promptSubmissionCount;
            case ContributorMetricTypeEnum.Flagged:
              return x.promptFlagCount;
            default:
              return x.promptUsageCount;
          }
        }
        // this.contributors = response.data.map((x: any) => {
        //   return {
        //     name: x.memberName,
        //     value: getSortFieldValue(this.topContributerMetricType, x),
        //     imageSrc: x.imageSrc ?? null
        //   }
        // });
        this.isTopContributorDataLoaded = true;
      },
      error: (e) => {
        this.isTopContributorDataLoaded = true;
        this.istopContributorErrorOccurr = true;
        console.error(e);
      }
    });
  }

  private setTableHeight() {
    const getCardHeight = document.getElementsByClassName('charts-wrapper')[0].clientHeight;
    const getCardHeaderHeight = document.getElementsByClassName('row-2-header')[0].clientHeight;
    let getTableDiv = document.querySelector('.contributor-list') as HTMLInputElement;
    getTableDiv.style.height = getCardHeight - getCardHeaderHeight + 'px';
  }

  public getBugTrendsData(): void {
    this.isBugTrendDataLoaded = false;
    const startDate = this.utilityService.getLocalDate(new Date(this.dashBoardService.dateRange.startDate), false, 'YYYY-MM-DD');
    const endDate = this.utilityService.getLocalDate(new Date(this.dashBoardService.dateRange.endDate), false, 'YYYY-MM-DD');

    this.dashBoardService.getTrendsByUserStories().subscribe({
      next: (response) => {
        const userStoriesArray: number[] = [];
        const bugsCountArray: number[] = [];
        // get month names from the response
        const monthNames = response.map((item: { monthYear: string | number | Date; }) => {
          // Extract the month part from the monthYear string and convert it to a Date object
          const monthDate = new Date(item.monthYear);
          // Get the month name using Intl.DateTimeFormat
          const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(monthDate);
          return monthName;
        });

        response.forEach((obj: any) => {
          userStoriesArray.push(obj.userStoryUsingGenAICount ?? 0);
          bugsCountArray.push(obj.bugsCount ?? 0);
        })
        this.trendChartConfig = {
          lineDataSet: {
            data: bugsCountArray,
            label: TrendsGraphLabel.BUGS,
          },
          barDataSet: {
            data: userStoriesArray,
            label: TrendsGraphLabel.USER_STORIES,
          },
        }
        this.trendLabels = monthNames;
        this.isBugTrendDataLoaded = true;
      },
      error: (e) => {
        this.isBugTrendDataLoaded = true;
        this.isBugTrendErrorOccur = true;
        console.error(e);
      },
    });
  }

  // isVisible(report: Report): boolean {
  // const userRole = this.userService.userRole[0];
  // const isContributorOrProjectLeader =
  // userRole === this.Roles.CONTRIBUTOR || userRole === this.Roles.PROJECT_LEADER;

  // const isExcludedReport =
  //   report.title === 'New Submissions' ||
  //   report.title === 'Prompts Flagged';

  // return !(isContributorOrProjectLeader && isExcludedReport);
  // }
}
