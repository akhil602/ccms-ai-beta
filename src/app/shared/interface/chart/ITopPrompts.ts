export interface ITopPrompts {
  id: number,
  name: string,
  usageCount: number,
  content: string,
  lastUsedDate: Date
}

export interface ITopKeywords {
  name: string,
  usageCount: number
}
