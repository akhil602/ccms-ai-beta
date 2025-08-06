// Angular
import { Component, Input, OnInit, OnDestroy, SimpleChanges } from '@angular/core';

// Local
import { IChartDataSetConfig } from 'src/app/shared/interface/chart/EpluseChatConfig';
import { UtilityService } from 'src/app/shared/services/utility/utility.service';
import { TrendsGraphLabel } from 'src/app/shared/interface/enums/dashboard.enum';

@Component({
  selector: 'trends-chart',
  templateUrl: './trends-chart.component.html',
  styleUrls: ['./trends-chart.component.css']
})
export class TrendsChartComponent implements OnInit, OnDestroy {

  chartConfig: any;
  legends: any[] =  [];

  @Input() trendDataSet: { barDataSet: IChartDataSetConfig<number>; lineDataSet: IChartDataSetConfig<number> };
  @Input() labels: string[] = [];
  @Input() isLegendVisible = true;

  constructor(
    private utiltiyService: UtilityService,
  ) {}

  ngOnInit(): void {
    this.chartConfig = {
      labels: [],
      dataSets: [],
      option: {
        scales: {
          x: {
            grid: {
              display: false,
            },
          },
          y: {
            grid: {
              display: true,
            },
            border: {
              dash: [10, 8]
            }
          },
        },
        plugins: {
          tooltip: {
            enabled: false,
            external: this.externalTooltipHandlerForProgramingLanguageUsage,
          },
          datalabels: {
            anchor: 'center',
              align: 'center',
              font: {
                  weight: 'bold'
              },
              formatter: function(value: any, context: any) {
                return '';
              },
          }
        }
      }
    };
    if (!this.isDataConfigurationEmpty()) {
      this.setTrendChartConfiguration();
      this.setLabels();
    }
  }

  ngOnChanges(changes: SimpleChanges){
    if (!this.isDataConfigurationEmpty()) {
      this.setTrendChartConfiguration();
      this.setLabels();
    }
  }
  private setLabels() {
    if (this.utiltiyService.isNullOrUndefined(this.chartConfig)) return;
    this.chartConfig.labels = this.labels;
  }

  private setTrendChartConfiguration() {
    if (this.utiltiyService.isNullOrUndefined(this.chartConfig)) return;
    this.chartConfig.dataSets = [];
    const barSet = {
      data: this.trendDataSet.barDataSet.data,
      label: this.trendDataSet.barDataSet.label,
      order: this.trendDataSet.barDataSet.order ?? 2,
      type: this.trendDataSet.barDataSet.type ?? 'bar',
      backgroundColor: this.trendDataSet.barDataSet.backgroundColor ?? '#8e98fd',
      hoverBackgroundColor: this.trendDataSet.barDataSet.hoverBackgroundColor ??  '#533aed',
      barThickness: 30
    };
    this.chartConfig.dataSets.push(barSet);

    const lineSet = {
      data: this.trendDataSet.lineDataSet.data,
      label: this.trendDataSet.lineDataSet.label,
      order:  this.trendDataSet.lineDataSet.order ?? 1,
      type: this.trendDataSet.lineDataSet.type ?? 'line',
      borderWidth: 3,
      backgroundColor: this.trendDataSet.lineDataSet.backgroundColor ?? '#fc1a66',
      borderColor: this.trendDataSet.lineDataSet.borderColor ?? '#fc1a66',

      // Point configuration
      pointRadius: 4,
      pointBorderColor: "#fff", // white point border
      pointBorderWidth: 3, // point border width
      pointBackgroundColor: this.trendDataSet.lineDataSet.pointBackgroundColor ??  '#fc1a66',
      pointHoverBackgroundColor: this.trendDataSet.lineDataSet.pointHoverBackgroundColor ??  '#fc1a66',
      pointHoverBorderColor: this.trendDataSet.lineDataSet.pointHoverBorderColor ??  '#fc1a66'
    };

    this.chartConfig.dataSets.push(lineSet);

    this.setLegends();
  }

  private setLegends() {
    this.chartConfig.dataSets.forEach( (x: any) => {
      this.legends.push({
        bgColor: x.backgroundColor,
        label: x.label
      });
    })
  }
  isDataConfigurationEmpty() {
    return this.utiltiyService.isNullOrUndefined(this.trendDataSet?.barDataSet)
            || this.utiltiyService.isNullOrUndefined(this.trendDataSet?.lineDataSet);
  }

    /** Method used to show tooltip
   * please note this method is only used for Programming Language Usage
   * for other type of tooltip please create new method
   */
    private externalTooltipHandlerForProgramingLanguageUsage = (context: any) => {
      // Show only one tooltip, so hide line graph tooltip
      if(context.tooltip.dataPoints[0].dataset.label === TrendsGraphLabel.BUGS) {
        return;
      }

      let tooltipEl = document.getElementById('chartjs-tooltip');
      const dataIndex = context.tooltip.dataPoints[0].dataIndex;

      const title = context.tooltip.title[0].toUpperCase();
      const v1 = context.tooltip.dataPoints[0].raw;
      const label1 = context.tooltip.dataPoints[0].dataset.label;
      const secondFieldData = this.trendDataSet.lineDataSet;
      const v2 = this.trendDataSet.lineDataSet.data[dataIndex];
      const label2 = secondFieldData?.label;
      // Create element on first render
      if (!tooltipEl) {
          tooltipEl = document.createElement('div');
          tooltipEl.style.backgroundColor = '#002675';
          tooltipEl.style.paddingLeft = '5px';
          tooltipEl.style.paddingRight = '5px';
          tooltipEl.style.borderRadius = '4px';
          tooltipEl.id = 'chartjs-tooltip';
          tooltipEl.innerHTML = '<table style="font-size:13px;"></table>';
          document.body.appendChild(tooltipEl);
      }

      // Hide if no tooltip
      const tooltipModel = context.tooltip;
      if (tooltipModel.opacity == 0) {
          tooltipEl.style.opacity = 0 + '';
          return;
      }
      // Set caret Position
      tooltipEl.classList.remove('above', 'below', 'no-transform');
      if (tooltipModel.yAlign) {
          tooltipEl.classList.add(tooltipModel.yAlign);
      } else {
          tooltipEl.classList.add('no-transform');
      }

      let innerHtml = '<thead style="padding-top:10px">';
      innerHtml += `<tr><th style="color:#07E5BE;padding:6px 6px 10px 6px;font-family:'Barlow-SemiBold';font-weight: 400;line-height: 140%;">${title}</th><tr>`;
      innerHtml += `<tr style="border-bottom: 1px solid #12398B"><th style="color:#FFF;padding:0px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: 400;line-height: 140%;">${label1}</th>
      <th style="color:#FFF;padding:0px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: 400;line-height: 140%;">${v1}</th>
      <tr>`;
      innerHtml += `<tr>
      <th style="color:#FFF;padding:6px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: 400;line-height: 140%;">${label2}</th>
      <th style="color:#FFF;padding:6px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: 400;line-height: 140%;">${v2}</th>
      <tr>`;
      innerHtml += '</thead>';

      let tableRoot = tooltipEl.querySelector('table');
      if (tableRoot) {
        tableRoot.innerHTML = innerHtml;
      }

      const position = context.chart.canvas.getBoundingClientRect();

      // Display, position, and set styles for font
      tooltipEl.style.opacity = 1 + '';
      tooltipEl.style.position = 'absolute';
      tooltipEl.style.left = position.left + window.pageXOffset + tooltipModel.caretX + 'px';
      tooltipEl.style.top = position.top + window.pageYOffset + tooltipModel.caretY + 'px';
      tooltipEl.style.padding = tooltipModel.padding + 'px ' + tooltipModel.padding + 'px';
      tooltipEl.style.pointerEvents = 'none';
    }

    ngOnDestroy(): void {
      let tooltipEl = document.getElementById('chartjs-tooltip');
      tooltipEl?.remove();
    }}
