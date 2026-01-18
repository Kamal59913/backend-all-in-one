import express, { Express, NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import errorHandler from "./error/errorHandler";

export const initializeMiddleware = (app: Express) => {
  app.use(cookieParser());

  app.use(express.json());
  app.use(bodyParser.json());

  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && err.message.includes("Unexpected")) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON syntax",
      });
    }
    next();
  });

  app.use(
    cors({
      origin: true,
      methods: "GET, POST, PUT, DELETE, OPTIONS, PATCH",
      allowedHeaders: "Content-Type, Authorization",
      credentials: true,
    })
  );

  app.use(errorHandler);
};
