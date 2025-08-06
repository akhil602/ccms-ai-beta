import { HeaderFieldType } from "./column-header";


export class DataTableColumnHeaderModel{
    constructor(fieldType: HeaderFieldType, field: string, header: string){
        this.fieldType = fieldType;
        this.field = field;
        this.header = header;
    }
     fieldType: HeaderFieldType;
     field : string;
     header: string;
}

export enum SortDirection {
  Ascending = 0,
  Descending = 1,
}

export type ClickedRowData = {
  type: string, /* col name */
  value: any /* row data */
}
