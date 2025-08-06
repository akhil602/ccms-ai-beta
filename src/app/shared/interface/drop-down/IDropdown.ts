export interface IDropDown<T> {
  label: string;
  value: T;
  disabled?: boolean;
  selectedLabel?: string;
  isAction?: boolean;
}
