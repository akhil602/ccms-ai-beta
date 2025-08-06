import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';

// Thrid party
import { ChartConfiguration, Chart } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Local
import { IChartDataSetConfig } from 'src/app/shared/interface/chart/EpluseChatConfig';

@Component({
  selector: 'stacked-bar-chart',
  templateUrl: './stacked-bar-chart.component.html',
  styleUrls: ['./stacked-bar-chart.component.css']
})
export class StackedBarChartComponent implements OnInit, OnChanges, OnDestroy {

  legends: any[] = [];
  barChartPlugins = [];
  barChartData: ChartConfiguration<'bar'>['data'];
  barChartOptions: ChartConfiguration<'bar'>['options'];

  @Input() labels: string[] = [];
  @Input() dataSets: IChartDataSetConfig<number>[] = [];
  @Input() numberOfStack = 2;

  constructor() {
    Chart.register(ChartDataLabels);
  }


  ngOnInit(): void {
    this.setStackedBarConfiguration();
  }

  ngOnChanges(changes: SimpleChanges): void {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName) && propName === 'dataSets' && this.dataSets.length > 0) {
        this.setStackedBarDataSet();
        this.setLegends();
      }
    }
  }

  private setStackedBarDataSet() {

    this.barChartData = {
      datasets: [],
      labels: this.labels,
    };

    this.dataSets.slice(0, this.numberOfStack).forEach(x => {
      this.barChartData.datasets.push({
        data: x.data, label: x.label,
        backgroundColor: x.backgroundColor ?? "#8D99FF",
        hoverBackgroundColor: x.hoverBackgroundColor ?? '#533aed',
        maxBarThickness: 22,
      });
    });
  }
  private setStackedBarConfiguration() {
    this.barChartOptions = {
      responsive: true,
      maintainAspectRatio: true,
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
          formatter: function (value, context: any) {
            return '';
          },
        }
      },

      scales: {
        x: {
          stacked: true,
          grid: {
            display: false
          }

        },
        y: {
          grid: {
            display: false
          },
          stacked: true,
          display: false
        }
      },

    };
  }

  /** Method used to show tooltip
   * please note this method is only used for Programming Language Usage
   * for other type of tooltip please create new method
   */
  private externalTooltipHandlerForProgramingLanguageUsage = (context: any) => {
    let tooltipEl = document.getElementById('chartjs-tooltip');
    const dataIndex = context.tooltip.dataPoints[0].dataIndex;

    const title = context.tooltip.title[0].toUpperCase();
    const v1 = context.tooltip.dataPoints[0].raw;
    const label1 = context.tooltip.dataPoints[0].dataset.label;
    const secondFieldData = this.dataSets.find(x => x.label !== label1);
    const v2 = this.dataSets.find(x => x.label !== label1)?.data[dataIndex];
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

  private setLegends() {
    this.legends = [];
    this.barChartData.datasets.slice().reverse().forEach(x => {
      this.legends.push({
        bgColor: x.backgroundColor,
        label: x.label
      });
    });
  }

  ngOnDestroy(): void {
    let tooltipEl = document.getElementById('chartjs-tooltip');
    tooltipEl?.remove();
  }

}
