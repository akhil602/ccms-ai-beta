
export type CategoryAndFrameworkDetails = {
  categories: CategoryDTO[];
  frameworks: FrameworkDTO[];
};

export interface CategoryDTO {
  id: number;
  name: string;
}

export interface FrameworkDTO {
  id: number;
  name: string;
}
