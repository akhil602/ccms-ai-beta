// Angular
import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';

// Third party
import { Chart, ChartConfiguration, ChartData } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Local
import { IDoughnutData } from 'src/app/shared/interface/chart/IDoughnut-data';

@Component({
  selector: 'doughnut-chart',
  templateUrl: './doughnut-chart.component.html',
  styleUrls: ['./doughnut-chart.component.css']
})
export class DoughnutChartComponent implements OnChanges, OnInit, OnDestroy {

  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'];
  doughnutChartDatasets: ChartData<"doughnut", {value: number, label: string}[], string> = {
    datasets: []
  };

  @Input() dataSets: IDoughnutData[] = [];

  constructor() {
    // Registering ChartDataLabels
    Chart.register(ChartDataLabels);
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName) && propName === 'dataSets') {
        this.setChartConfiguration();
        if (this.dataSets.length > 0) {
          this.setChartDataSetsValue();
        }
      }
    }
  }

  isDataSetEmpty() {
    return this.dataSets.length === 0;
  }

  private  setChartConfiguration() {
    this.doughnutChartOptions = {
      responsive: true,
      scales: {
        x: {
          grid: {
            display: false,
          },
          display: false,
        },
        y: {
          grid: {
            display: false,
          },
          display: false,
        }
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
              weight: 'bold'
          },
          formatter: function(value, context: any) {
            const dataPoint = context.dataset.data[context.dataIndex];
            const availableAreaOfDataPoint = parseInt((dataPoint.r * 0.7/ 2) + '') - 3;
            if (availableAreaOfDataPoint <= dataPoint.label.length) {
              if (availableAreaOfDataPoint === 0) {
                return '';
              }
              return dataPoint.label.substring(0, availableAreaOfDataPoint) + '...';
            }
            return dataPoint.label;
          },
        }
      }
    };
  }

  private externalTooltipHandler = (context: any) => {
    let tooltipEl = document.getElementById('chartjs-tooltip');

    const {label , value} = context.tooltip.dataPoints[0].raw;
    // Create element on first render
    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'chartjs-tooltip';
        tooltipEl.innerHTML = '<table style="background-color:#002675;border-radius:4px;font-size:13px;"></table>';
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

    let innerHtml = '<thead>';
    innerHtml += `<tr><th style="color:#07E5BE;padding:4px 6px 0px 6px;font-family:'Barlow-SemiBold';font-weight: inherit;line-height: 140%;">${label}</th><tr>`;
    innerHtml += `<tr><th style="color:#FFF;padding:0px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: inherit;line-height: 140%;">${value} times</th><tr>`;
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

  private setChartDataSetsValue() {
    const availableDataSetValues: { label: string; value: number; r: number }[] = [];
    const backgroundColors: string[] = [];
    this.dataSets.sort((a: any, b: any) => b.value - a.value);
    const max = this.dataSets[0]?.value * 1.2;
    this.dataSets.forEach(x => {
      availableDataSetValues.push({
        label: x.label,
        value: x.value,
        r: parseInt(((x.value / max) * 100) + '')
      });
      backgroundColors.push(x.backgroundColor!);
    });
    this.doughnutChartDatasets = {
      datasets: [{
        data: availableDataSetValues,
        backgroundColor: backgroundColors,
        borderWidth: 2
      }]
    };
  }

  ngOnDestroy(): void {
    let tooltipEl = document.getElementById('chartjs-tooltip');
    tooltipEl?.remove();
  }
}
