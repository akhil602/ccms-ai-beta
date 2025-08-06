// Angular
import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';

// Thrid party
import { Chart, BubbleDataPoint, ChartConfiguration } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Local
import { IChartDataSetConfig } from 'src/app/shared/interface/chart/EpluseChatConfig';

@Component({
  selector: 'app-bubble-chart',
  templateUrl: './bubble-chart.component.html',
  styleUrls: ['./bubble-chart.component.css']
})
export class BubbleChartComponent implements OnInit, OnChanges, OnDestroy {

  bubbleDataPoints: BubbleDataPoint[] = [];
  bubbleChartDatasets: ChartConfiguration<'bubble'>['data']['datasets'] = [];
  bubbleChartOptions: ChartConfiguration<'bubble'>['options']
  legends: any[] = [];
 

  @Input() dataSets: IChartDataSetConfig<{label: string, value: number}>[] = [];

  constructor() {
    // Registering ChartDataLabels
    Chart.register(ChartDataLabels);
  }

  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (propName === 'dataSets') {
        if (!this.isDataSetEmpty()) {
          this.setDataValue();
        }
      }
    }
  }

  ngOnInit(): void {}

  isDataSetEmpty() {
    return this.dataSets.length === 0;
  }

  private setDataValue() {
    this.gernateCoordinateForBubbleChart();    
    this.setChartConfifuration();
  }

  private setChartConfifuration() {
    this.bubbleChartOptions = {
      responsive: true,
      layout:{
        autoPadding: false,
        padding :{   
          left: -40,
          right: -40,      
          top: -40
        },
      },
      scales: {
        x: {
          min: 0,
          max: 65,
          grid: {
            display: false,
          },
          display: false,
        },
        y: {
          min: 0,
          max: 30,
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
            if ((dataPoint.r * 0.7/ 2) <= dataPoint.label.length) {
              return '';
            }
            return dataPoint.label;
          },
          offset: 2,
          padding: 0
        }
      }
    };
  }

  private externalTooltipHandler = (context: any) => {
    let tooltipEl = document.getElementById('chartjs-tooltip');

    const {label , radius} = context.tooltip.dataPoints[0].raw;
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
    innerHtml += `<tr><th style="color:#FFF;padding:0px 6px 4px 6px;font-family:'PublicSans-Regular';font-weight: inherit;line-height: 140%;">${radius} times</th><tr>`;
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

  private gernateCoordinateForBubbleChart() {
    let bubbles = this.dataSets.flatMap(dataSet => {
      return dataSet.data.map(data => {
        return {
          radius: data.value,
          label : dataSet.label,
          datalabel: data.label,
          x: 0,
          y: 0,
        };
      });
    });
    // Sort the bubbles by size (radius) in descending order
    bubbles.sort((a: { radius: number; }, b: { radius: number; }) => b.radius - a.radius);


    const percentage = bubbles[0].radius * 0.8;
    this.createRandomBubbles(bubbles, percentage);
    this.bubbleChartDatasets = [];
    this.dataSets.forEach(x => {
      const availableDataPoints = bubbles.filter((z)=> x.label === z.label);

      const filterDataPoints: any[] = availableDataPoints.map((point: any) => {
        return {
          x: point.x,
          label: point.datalabel,
          y: point.y,
          r: point.r,
          radius: point.radius
        }
      });

      this.bubbleChartDatasets.push({
        label: x.label,
        data: filterDataPoints,
        backgroundColor: x.backgroundColor,
        borderColor: x.borderColor,
        borderWidth: 2
      });
    });
  }

  private createRandomBubbles(bubbles: any[], radiusPe = 1) {
    const chartWidth = 60;
    const chartHeight = 30;
    const repulsionFactor = 0; // Adjust this value to control bubble repulsion


    bubbles.forEach(bubble => {
      const radius = parseInt(((bubble.radius / radiusPe) * 100) + '')
      const x = Math.random() * chartWidth;
      const y = Math.random() * chartHeight;

      bubble.r = radius;
      bubble.x = x;
      bubble.y = y;
    });

    this.applyForces(bubbles, repulsionFactor);
  }

  private applyForces(bubbles: any[], repulsionFactor: number) {
    const damping = 0.9; // Damping factor to reduce oscillation

    for (let i = 0; i < bubbles.length; i++) {
      for (let j = 0; j < bubbles.length; j++) {
        if (i !== j) {
          const bubble1 = bubbles[i];
          const bubble2 = bubbles[j];
          const dx = bubble2.x - bubble1.x;
          const dy = bubble2.y - bubble1.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = bubble1.r + bubble2.r;

          if (distance < minDistance) {
            const angle = Math.atan2(dy, dx);
            const overlap = minDistance - distance;
            const moveX = (overlap / 2) * Math.cos(angle);
            const moveY = (overlap / 2) * Math.sin(angle);

            bubble1.oldX = bubble1.x;
            bubble1.oldY = bubble1.y;
            bubble2.oldX = bubble2.x;
            bubble2.oldY = bubble2.y;
            bubble1.x -= moveX * repulsionFactor;
            bubble1.y -= moveY * repulsionFactor;
            bubble2.x += moveX * repulsionFactor;
            bubble2.y += moveY * repulsionFactor;
          }
        }
      }
    }

    // Apply damping to prevent excessive movement
    bubbles.forEach((bubble) => {
      if (bubble.oldX) {
        bubble.x += (bubble.x - bubble.oldX) * damping;
        bubble.y += (bubble.y - bubble.oldY) * damping;
      }
      delete bubble.oldX;
      delete bubble.oldY;
    });
  } 

  ngOnDestroy(): void {
    let tooltipEl = document.getElementById('chartjs-tooltip');
    tooltipEl?.remove();
  }

}
