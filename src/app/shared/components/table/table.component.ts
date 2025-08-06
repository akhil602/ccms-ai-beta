// Angular
import { Component, Input } from '@angular/core';

// Local
import { HeaderFieldType, IColumnHeader } from '../../interface/table/column-header';


@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.css']
})
export class TableComponent {

  @Input() noRecordFoundText = '';
  @Input() widthType = 'px';
  @Input() maxNumberOfRows = 2;
  @Input() columnHeaders: IColumnHeader[] = [];
  @Input() data: any[] = [];

  get headerFieldType() {
    return HeaderFieldType;
  }

  isDataEmpty() {
    return this.columnHeaders.length === 0 || this.data?.length === 0;
  }
}
