import { DashBoarTypeEnum } from "../enums/dashboard.enum";

export interface IProject {
  id: number;
  name: string;
  memberCount: number;
  codingConventions?: DashBoarTypeEnum[];
  createdOn: Date;
  updatedOn: Date;
}

export interface IProjectTeam {
  id: number;
  name: string;
  accessToken: string;
  email: string;
  isValidToken: boolean;
  memberProfileImageUrl: string;
  codingConventions?: DashBoarTypeEnum[];
}

export interface JiraBoard {
  apiToken: string;
  emailId: string;
  id: number
  isActive: boolean
  name: string;
  projectBoardId: string;
  projectDomainUri: string;
  projectId: number
}
