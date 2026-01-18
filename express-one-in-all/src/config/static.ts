import express, { Express } from "express";

export const setupStaticFiles = (app: Express) => {
  app.use("/assets", express.static("src/assets"));
};