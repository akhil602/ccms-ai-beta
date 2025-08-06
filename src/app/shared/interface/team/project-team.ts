import { Role } from '../enums/role.enum';

export interface ProjectTeam {
  projectTeamName: string;
  members: Member[];
}

export interface Member {
  email: string;
  name: string;
  roleId: Role;
}
