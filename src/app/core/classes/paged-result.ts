export class PagedResult<T> {
  filter(arg0: (project: any) => any): any {
    throw new Error('Method not implemented.');
  }
  data: T[];
  totalCount: number;

  public PagedResult() {
    this.data = [] as T[];
    this.totalCount = 0;
  }
}
