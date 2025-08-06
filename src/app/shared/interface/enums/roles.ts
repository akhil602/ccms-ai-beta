type RoleNames = 'ADMIN' | 'PROMPT_APPROVER' | 'PROJECT_LEADER' | 'CONTRIBUTOR';
type DynamicEnum <T extends number> = {
  [K in RoleNames]: T;
};

export type Roles = DynamicEnum<number>;


