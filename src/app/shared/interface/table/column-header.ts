import { DataTableColumnHeaderModel } from "./data-model";

export interface IColumnHeader {
  width: number;
  headerData: DataTableColumnHeaderModel;
  alignment?: 'end' | 'start' | 'center';
  tooltip?: string;
  sort?: boolean;
  actions?: Actions[];
  copyField?: CopyField;
  callback?: (event: any, col: IColumnHeader) => void
}

export enum HeaderFieldType {
  Text = 1,
  Alink = 2,
  Date = 3,
  Html = 4,
  Number = 5,
  DateTime = 6,
  Action = 7,
  Input = 8,
  Chip = 9,
  Dropdown = 10,
}
export interface Actions{
  header: string;
  tooltip?: string;
  type: ActionType;
  callback?: (event: any) => void;
}

export enum ActionType {
  RevokeAccess,
  RemoveUser,
  RegenrateToken,
  DeactivateTeam
}

interface CopyField {
  copy: boolean;
  field: string;
}

