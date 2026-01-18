/**
 * Generic Base Repository Interface
 * Defines common CRUD operations that any repository should implement.
 */
export interface IBaseRepository<T, CreateDto, UpdateDto> {
  create(data: CreateDto): Promise<T>;
  findAll(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }): Promise<[T[], number]>; // Returns [items, totalCount]
  findById(id: string): Promise<T | null>;
  findOne(where: any): Promise<T | null>;
  update(id: string, data: UpdateDto): Promise<T | null>;
  remove(id: string): Promise<T | null>;
  softDelete(id: string): Promise<T | null>;
}
