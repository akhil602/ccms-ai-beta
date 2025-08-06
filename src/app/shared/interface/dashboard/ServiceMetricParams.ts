import { FilterParameter } from "../table/filter-paramter";
import { DashBoarTypeEnum as ServiceType } from '../enums/dashboard.enum';

export interface IServiceRequestParams {
  serviceType: ServiceType
  metricType?: number;
  startDate?: Date;
  endDate?: Date;
  maxCount?: number;
  filterParamter?: FilterParameter
}
