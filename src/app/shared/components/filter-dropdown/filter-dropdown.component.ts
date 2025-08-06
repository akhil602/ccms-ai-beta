// Angular
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';

// Local
import { UtilityService } from '../../services/utility/utility.service';
import { IDropDown } from '../../interface/drop-down/IDropdown';

@Component({
  selector: 'filter-dropdown',
  templateUrl: './filter-dropdown.component.html',
  styleUrls: ['./filter-dropdown.component.css']
})
export class FilterDropdownComponent implements OnChanges {

  menuOpened = false;

  @Input() selectedItem: IDropDown<any>;
  @Input( {required: true} ) dropdownItems: IDropDown<any>[] = [];
  @Input() placeholder = '';
  @Input() className = '';
  @Input() panelOpen = false;
  @Input() disabled = false;

  @ViewChild('matSelect') matSelect: any;

  @Output() onChange = new EventEmitter<IDropDown<any>>();

  constructor(
    private utllityService: UtilityService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName) && propName === 'panelOpen') {
        if (this.matSelect && this.panelOpen === false) {
          this.matSelect.toggle();
        }

      }
    }
  }

  isSelectedItemNull() {
    return this.utllityService.isNullOrUndefined(this.selectedItem);
  }

  getSelectedContent() {
    if (this.utllityService.isNullOrUndefined(this.selectedItem)) {
      return this.placeholder;
    }
    if(this.selectedItem.selectedLabel !== undefined && this.placeholder !== undefined) {
      this.selectedItem.selectedLabel = this.placeholder;
    }
    return this.selectedItem.selectedLabel ?? this.selectedItem.label;
  }

  onItemSelect(item: IDropDown<any>) {
    this.selectedItem = item;
    this.onChange.emit(this.selectedItem);
  }
}
