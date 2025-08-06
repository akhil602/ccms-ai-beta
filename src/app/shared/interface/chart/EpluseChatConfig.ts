export interface IChartDataSetConfig<T> extends IChartStyle{
  data: T[]
}

export interface IChartStyle {
  order?: number,
  label: string,
  type?: 'line' | 'bar',
  backgroundColor?: string,
  borderColor?: string,
  pointBackgroundColor?: string,
  hoverBackgroundColor?: string,
  pointBorderColor?: string,
  pointHoverBackgroundColor?: string,
  pointHoverBorderColor?: string
}

export interface ChartScales {
  yAxes: ChartAxesConfig[];
  xAxes: ChartAxesConfig[];
}

export interface ChartLegendConfig {
  text: string,
  display: boolean,
  position: any;
}
export interface ChartAxesConfig {
  ticks: ChartTickConfig,
  barpercentage?: number,
  barThickness?: number,  // number (pixels) or 'flex'
  maxBarThickness?: number // number (pixels)
}

export interface ChartTickConfig {
  min?: string | number;
  max?: string | number;
  beginAtZero?: boolean;
}
