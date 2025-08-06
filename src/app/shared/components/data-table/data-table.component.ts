// Angular
import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener,
    Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';

// Third party
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { merge } from 'rxjs';

// Local
import { ActionType, HeaderFieldType, IColumnHeader } from '../../interface/table/column-header';
import { AppConstants } from 'src/app/core/constant/app.constant';
import { UtilityService } from '../../services/utility/utility.service';
import { Illustration } from '../../interface/enums/Illustration.enum';
import { SnackbarService } from '../../services/snackbar/snackbar.service';
import { SnackbarStatus } from '../../interface/enums/snackbar.enum';

@Component({
  selector: 'data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.css'],
})
export class DataTableComponent implements OnInit, OnChanges, AfterViewInit {
  matPageSize: number;
  displayedColumns: any;
  pageSizeOptions = AppConstants.Pagination.pageSizeOptions;
  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  HeaderFieldType: typeof HeaderFieldType = HeaderFieldType;
  actionType = ActionType;
  expandChips = false;
  projectManagementActionsEnum = ActionType;
  createTeamDefaultRoleId: number;

  @Input() showPaginator = true;
  @Input() showSort = true;
  @Input() tableData: any[] = [];
  @Input() columnHeaders: any[] = [];
  @Input() totalCount: number;
  @Input() pageSize: number;
  @Input() activeSort: string;
  @Input() matsortDirection: 'desc' | 'asc' = 'asc';
  @Input() loading = false;
  @Input() updateTableDataExplicitly = false;
  @Input() emptyStateTitle = 'No New submissions, Yet';
  @Input() emtptyStateDescription = 'Please come back later to check again';
  @Input() illustrationType = Illustration.NoRecordsConfusedResponse;
  @Input() dropdownValues: any[];
  @Input() isActionButtonClicked = false;
  @Output() matTableChange = new EventEmitter<{sort: MatSort, paginator: MatPaginator}>();
  @Output() editChange = new EventEmitter<string>();
  @Output() onActionClicked = new EventEmitter<{type: ActionType, value: any}>();
  @Output() rowDeletion = new EventEmitter<number>();
  @Output() dropdownSelection = new EventEmitter<{value: any, index: number}>();

  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatTable, {static: false}) table : MatTable<any>  // Initialize
  @ViewChild(MatTable, { read: ElementRef, static: true }) private matTableRef: ElementRef;

  constructor(
    private utlityService: UtilityService,
    private snackbarService: SnackbarService
  ) { }

  @HostListener('window:resize', ['$event'])
  sizeChange() {
    this.setColumnWidths();
  }

  ngOnInit() {
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
      // To handle the empty sort direction
      if (this.sort.direction === '') {
        this.sort.direction = this.sort.start;
        this.sort._stateChanges.next();
      }
    });
    this.paginator._intl.itemsPerPageLabel = 'Results per page';
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setColumnWidths();
    }, 10);
    merge(this.sort.sortChange, this.paginator.page).subscribe(data => {
      this.matTableChange.emit({ sort: this.sort, paginator: this.paginator });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    for (const propName in changes) {
      if (!changes.hasOwnProperty(propName)) {
        break;
      }
      switch (propName) {
        case 'tableData':
          this.dataSource.data = this.tableData;
          this.showPaginator = this.totalCount > this.pageSize;
          this.setColumnWidths();
          break;
        case 'columnHeaders':
          this.displayedColumns = this.columnHeaders.filter(x => !x.hide).map(c => c.headerData.field);
          break;
        case 'pageSize':
          if (this.pageSize) {
            this.matPageSize = this.pageSize;
          }
          break;
        case 'matsortDirection':
          this.sort.direction = this.matsortDirection;
          if (this.updateTableDataExplicitly) {
            this.dataSource.data = this.tableData;
            this.setColumnWidths();
          }
          break;
        case 'activeSort':
          this.sort.active = this.activeSort;
          if (this.updateTableDataExplicitly) {
            this.dataSource.data = this.tableData;
            this.setColumnWidths();
          }
          break;
        case 'dropdownValues':
          if(changes[propName].currentValue.length) {
            const match = changes[propName].currentValue.find((obj: {id: number, name: string}) => obj.name === "Contributor");
            this.createTeamDefaultRoleId = match.id;
          }
          break;
        default:
          break;
      }
    }
  }

  getRowData(col: any, row: any) {
    if (typeof col.cell !== 'undefined') {
      return col.cell(row);
    }
    return row[col.headerData.field];
  }

  setEmailValidationState(col: any, row: any) {
    if (this.isActionButtonClicked && col.headerData.field === 'emailId') {
      return AppConstants.EmidsEmailRegex.test(row[col.headerData.field]);
    }

    return true;
  }

  getLocaleDate(value: Date, showTime = false) {
    return this.utlityService.getUTCDate(value, showTime);
  }

  onCellItemClick(rowValue: any, col: IColumnHeader) {
    if (typeof col.callback !== 'undefined') {
      col.callback(rowValue, col);
    }
    return true;
  }

  onAction(type: ActionType, value: any) {
    if(type === ActionType.RegenrateToken) {
      value.showSpinner = true;
    }
    this.onActionClicked.emit({type, value});
  }

  getAvailableActions(col: IColumnHeader, row: any) {
    return col.actions?.filter(x => row.actions.includes(x.type));
  }
  onCopyClicked(copiedText: string, row: any) {
    this.tableData.forEach(element => {
      element.isCopied = false;
    });
    navigator.clipboard.writeText(copiedText);
    row.isCopied = true; 
  }

  // This is to resize the specific column on resize event
  onResizeEnd(event: any, columnName: string): void {
    if (event.edges.right) {
      const newWidth = event.rectangle.width;
      this.setColumnWidth(columnName, newWidth);
    }
  }

  private setColumnWidths() {
    const availableTableWidth: number = this.matTableRef.nativeElement.clientWidth - 20;
    if (availableTableWidth < 0)
      return;
    let totalConsumingWidth = 0;
    this.columnHeaders.forEach((x: IColumnHeader) => {
      totalConsumingWidth += x.width;
    });
    if (totalConsumingWidth < availableTableWidth) {
      this.columnHeaders.forEach(x => {
        const percentage = (x.width / totalConsumingWidth);
        x.width = percentage * availableTableWidth;
      });
    }
  }

  private setColumnWidth(columnName: string, width: number) {
    if (columnName.indexOf('.') !== -1) {
      columnName = columnName.split('.').join('-');
    }
    const columnEls = Array.from(document.getElementsByClassName('mat-column-' + columnName));
    columnEls.forEach((el: any) => {
      el.style.width = width + 'px';
      el.style.minWidth = width + 'px';
      el.style.maxWidth = width + 'px';
    });
  }

  public handlePageBottom(event: PageEvent) {
    this.paginator.pageSize = event.pageSize;
    this.paginator.pageIndex = event.pageIndex;
    this.paginator.page.emit(event);
  }

  handleValueChange(newValue: string, row: any, columnHeader: string): void {
    row[columnHeader] = newValue;
      };

  handleRowDelete(index: number): void {
    this.tableData.splice(index, 1);
    this.dataSource.data = this.tableData;
    this.rowDeletion.emit(index);
  }

  onSelection(selection: any, index: number): void {
    this.dropdownSelection.emit({ value: selection, index });
  }

}
