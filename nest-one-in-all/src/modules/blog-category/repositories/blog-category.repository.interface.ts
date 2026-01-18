export interface IBlogCategoryRepository {
  create(data: any): Promise<any>;
  findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    populate?: string[];
  }): Promise<[any[], number]>;
  findById(id: string, populate?: string[]): Promise<any | null>;
  findOne(where: any, populate?: string[]): Promise<any | null>;
  update(id: string, data: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  softDelete(id: string): Promise<any | null>;
  findByName(name: string): Promise<any | null>;
}
