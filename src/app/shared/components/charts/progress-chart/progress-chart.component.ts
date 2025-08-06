// Angular
import { Component, Input, OnDestroy, OnInit } from '@angular/core';

// Thrid party
import { Chart } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Local
import { IChartDataSetConfig } from 'src/app/shared/interface/chart/EpluseChatConfig';
import { ITopPrompts } from 'src/app/shared/interface/chart/ITopPrompts';

export enum BarValueType {
  DataValue = 1,
  TotalValue = 2,
}

@Component({
  selector: 'progress-chart',
  templateUrl: './progress-chart.component.html',
  styleUrls: ['./progress-chart.component.css'],
})
export class ProgressChartComponent implements OnInit, OnDestroy {
  constructor() {
    Chart.register(ChartDataLabels);
  }

  public chartConfig: any = {
    labels: [],
    dataSets: [],
    option: {
      elements: {
        point: {
          borderColor: 'rgb(255,255,0)',
          backgroundColor: 'gray',
        },
      },
      indexAxis: 'y',
      scales: {
        x: {
          ticks: {
            maxTicksLimit: 20
          },
          grid: {
            display: true,
          },
          border: {
            dash: [9, 8],
          },
          min: 0,
          max: 100,
        },
        y: {
          stacked: true,
          grid: {
            display: true,
            drawBorder: false,
            lineWidth: 0,
          },
        },
      },
      plugins: {
        legend: {
          display: false, // Hide legend,
        },
        tooltip: {
          enabled: false,
          external: this.externalTooltipHandler,
        },
        datalabels: {
          anchor: 'center',
          align: 'center',
          font: {
            weight: 'bold',
          },
          formatter: () => {
            return '';
          },
          offset: 0,
          padding: 0,
        },
      },
    },
  };

  @Input() data: Array<ITopPrompts>;
  @Input() promptDataSet: { barDataSet: IChartDataSetConfig<number> };
  @Input() isLegendVisible = false;

  private labels: Array<string> = [];
  private datasets: Array<number> = [];
  peakDataValue: number;

  ngOnInit(): void {
    this.labels = [];
    this.datasets = [];
    if (this.data) {
      this.peakDataValue = Math.ceil((this.data[0]?.usageCount ?? 100) / 10) * 10;
      this.chartConfig.option.scales.x.max = this.peakDataValue;
      this.chartConfig.option.scales.x.ticks.maxTicksLimit = 11; // 10 divisions in chart
      this.chartConfig.option.scales.x.ticks.stepSize = this.peakDataValue / 10;
      this.data = this.data.slice(0, 10);
      this.data.forEach((value) => {
        if (value) {
          this.labels.push(value.name.length > 17 ? value.name.substring(0, 20) + '...' : value.name);
          this.datasets.push(value.usageCount);
        }
      });
      if (this.data.length) {
        this.setLabels();
        this.setPromptChartConfiguration();
      }
    }
  }

  setLabels() {
    this.chartConfig.labels = this.labels;
  }

  setPromptChartConfiguration() {
    this.chartConfig.dataSets = [];
    const barSet = {
      data: this.datasets,
      label: this.labels,
      type: 'bar',
      backgroundColor: '#D5D2ED',
      hoverBackgroundColor: '#533aed',
      barThickness: 15,
      barValueType: BarValueType.DataValue,
    };
    this.chartConfig.dataSets.push(barSet);

    const dynamicDataSet = {
      data: this.datasets.map(() => this.peakDataValue),
      backgroundColor: '#F0F2F9',
      barThickness: 15,
      barValueType: BarValueType.TotalValue,
      hoverBackgroundColor: '#F0F2F9',
    };

    this.chartConfig.dataSets.push(dynamicDataSet);
  }

  private externalTooltipHandler(context: any): void {
    let tooltipEl = document.getElementById('chartjs-tooltip');

    const tooltipValue = context.tooltip.dataPoints[0].raw;
    const barValueType = context.tooltip.dataPoints[0].dataset?.barValueType;

    if (tooltipValue === undefined || barValueType === BarValueType.TotalValue) {
      return;
    }

    // Create element on first render
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'chartjs-tooltip';
      tooltipEl.innerHTML = '<table style="background-color:#002675;font-size:13px;border-radius: 4px;"></table>';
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

    const colors = tooltipModel.labelColors[0];
    let style = 'background:' + colors.backgroundColor;
    style += '; border-color:' + colors.borderColor;
    style += '; border-width: 2px';
    style += '; font-size: 12px';

    let innerHtml = '<thead>';
    innerHtml += `<tr><th style="color:#fff;font-family:'PublicSans-Regular';font-weight: inherit;padding:6px;border-radius: 4px;">${tooltipValue} times</th><tr>`;
    innerHtml += '</thead>';

    let tableRoot = tooltipEl.querySelector('table');
    if (tableRoot) {
      tableRoot.innerHTML = innerHtml;
    }

    const position = context.chart.canvas.getBoundingClientRect();

    // Display, position, and set styles for font
    tooltipEl.style.opacity = 1 + '';
    tooltipEl.style.position = 'absolute';
    tooltipEl.style.left =
      position.left + window.pageXOffset + tooltipModel.caretX + 'px';
    tooltipEl.style.top =
      position.top + window.pageYOffset + tooltipModel.caretY + 'px';
    tooltipEl.style.padding =
      tooltipModel.padding + 'px ' + tooltipModel.padding + 'px';
    tooltipEl.style.pointerEvents = 'none';
  }

  ngOnDestroy(): void {
    let tooltipEl = document.getElementById('chartjs-tooltip');
    tooltipEl?.remove();
  }
}
