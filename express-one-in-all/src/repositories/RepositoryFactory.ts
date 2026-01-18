import {
  IBlogRepository,
  IBlogCategoryRepository,
} from "./interfaces/IFeatureRepositories";
import { IUserRepository } from "./interfaces/IUserRepository";
import {
  IRoleRepository,
  IPermissionRepository,
} from "./interfaces/ISecurityRepositories";
import { MongooseBlogRepository } from "./mongoose/MongooseBlogRepository";
import { MongooseBlogCategoryRepository } from "./mongoose/MongooseBlogCategoryRepository";
import { MongooseUserRepository } from "./mongoose/MongooseUserRepository";
import { MongooseRoleRepository } from "./mongoose/MongooseRoleRepository";
import { MongoosePermissionRepository } from "./mongoose/MongoosePermissionRepository";
import { PrismaBlogRepository } from "./prisma/PrismaBlogRepository";
import { PrismaBlogCategoryRepository } from "./prisma/PrismaBlogCategoryRepository";
import { PrismaUserRepository } from "./prisma/PrismaUserRepository";
import { PrismaRoleRepository } from "./prisma/PrismaRoleRepository";
import { PrismaPermissionRepository } from "./prisma/PrismaPermissionRepository";

export enum DatabaseType {
  PRISMA = "prisma",
  MONGOOSE = "mongoose",
}

export class RepositoryFactory {
  private static dbType = (
    process.env.DB_TYPE || DatabaseType.MONGOOSE
  ).toLowerCase();

  static getBlogRepository(): IBlogRepository {
    if (this.dbType === DatabaseType.PRISMA) {
      return new PrismaBlogRepository();
    }
    return new MongooseBlogRepository();
  }

  static getBlogCategoryRepository(): IBlogCategoryRepository {
    if (this.dbType === DatabaseType.PRISMA) {
      return new PrismaBlogCategoryRepository();
    }
    return new MongooseBlogCategoryRepository();
  }

  static getUserRepository(): IUserRepository {
    if (this.dbType === DatabaseType.PRISMA) {
      return new PrismaUserRepository();
    }
    return new MongooseUserRepository();
  }

  static getRoleRepository(): IRoleRepository {
    if (this.dbType === DatabaseType.PRISMA) {
      return new PrismaRoleRepository();
    }
    return new MongooseRoleRepository();
  }

  static getPermissionRepository(): IPermissionRepository {
    if (this.dbType === DatabaseType.PRISMA) {
      return new PrismaPermissionRepository();
    }
    return new MongoosePermissionRepository();
  }
}
