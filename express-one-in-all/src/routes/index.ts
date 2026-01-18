import { Express } from "express";
import authRouter from "./auth/auth.route";
import blogRoute from "./blog/blog.route";
import fileUploadRoute from "./file-upload/file-upload.route";
import roleRoute from "./role/role.route";
import userRouter from "./user/user.route";
import permissionRoute from "./permission/permission.route";

export const initializeRoutes = (app: Express) => {
  app.use("/api/auth", authRouter);
  app.use("/api/blog", blogRoute);
  app.use("/api/file-upload", fileUploadRoute);
  app.use("/api/role", roleRoute);
  app.use("/api/user", userRouter);
  app.use("/api/permission", permissionRoute);
  app.post("/message", (req, res) => {
    res.sendStatus(200);
  });
};
