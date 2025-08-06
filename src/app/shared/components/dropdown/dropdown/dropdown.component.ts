// Core
import { Component, Input, Output, EventEmitter } from '@angular/core';

// Third Party
import { MatSelectChange } from '@angular/material/select';

interface Dropdown {
  id: number;
  name: string;
}
@Component({
  selector: 'app-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.css'],
})
export class DropdownComponent {
  @Input() selection: number;
  @Input() items: Dropdown[] = [];
  @Input() placeholder: string;

  @Output() onChange = new EventEmitter<number>();

  public onItemSelect(item: MatSelectChange) {
    this.onChange.emit(item.value);
  }
}
