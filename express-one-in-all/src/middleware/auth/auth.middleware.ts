import jwt from "jsonwebtoken";
import { config } from "dotenv";
import { Request, Response, NextFunction } from "express";
import { RepositoryFactory } from "../../repositories/RepositoryFactory";

config();

const userRepo = RepositoryFactory.getUserRepository();

interface AuthRequest extends Request {
  user?: any;
}

const auth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.header("Authorization");
    const token =
      (authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.replace("Bearer ", "")
        : undefined) ||
      req.cookies?.token ||
      req?.cookies?.["token-admin"] ||
      req?.body?.token;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Token missing",
      });
      return;
    }

    try {
      const decodedToken = jwt.verify(
        token,
        process.env.JWT_SECRET as string,
      ) as { id: string };

      if (!decodedToken || !decodedToken.id) {
        res
          .status(401)
          .json({ success: false, message: "Invalid access token" });
        return;
      }

      const user = await userRepo.findById(decodedToken.id, ["roleId"]);

      if (!user) {
        res
          .status(401)
          .json({ success: false, message: "Invalid access token" });
        return;
      }

      req.user = user;
      next();
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message || "Invalid access token",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      error: "Something went wrong during token validation",
    });
  }
};

export { auth };
