import { IBaseRepository } from "./IBaseRepository";

export interface IBlogRepository extends IBaseRepository<any> {
  toggleStatus(id: string): Promise<any>;
}

export interface IBlogCategoryRepository extends IBaseRepository<any> {
  // Add category specific methods if needed
}
