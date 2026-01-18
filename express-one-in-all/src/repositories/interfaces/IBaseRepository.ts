export interface IBaseRepository<T> {
  findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[T[], number]>;

  findById(id: string, populate?: string[]): Promise<T | null>;

  findOne(where: any, populate?: string[]): Promise<T | null>;

  create(data: any): Promise<T>;

  update(id: string, data: any): Promise<T | null>;

  delete(id: string): Promise<boolean>;
}
