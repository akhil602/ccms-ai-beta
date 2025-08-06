export enum  DashBoarTypeEnum {
  Dev = 1,
  Product = 2,
  QA = 3,
}

export enum PromptMetricTypeEnum {
  "Frequency of Use" = 0,
  "Recency of Use" = 1
}

export enum ContributorMetricTypeEnum {
  Used,
  Flagged,
  Submitted
}

export enum TopTeamsMetricTypeEnum {
  "# of Times Used" = 0,
  "# of Users Using Prompts" = 1
}

export enum TopStatsTypeEnum {
  TopPrompts = 1,
  TopContributors = 2,
  TopTeams = 3,
  SearchWithNoResults = 4,
  TotalCost = 5,
}

export enum TrendsGraphLabel {
  USER_STORIES = "User Stories",
  BUGS = "Bugs"
}