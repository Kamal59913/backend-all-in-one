import { IBaseRepository } from "./IBaseRepository";

export interface IRoleRepository extends IBaseRepository<any> {
  findByName(name: string): Promise<any | null>;
}

export interface IPermissionRepository extends IBaseRepository<any> {
  findByName(name: string): Promise<any | null>;
}
