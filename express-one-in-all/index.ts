import express from "express";
import { config } from "dotenv";
import { initializeRoutes } from "./src/routes";
import dbConnect from "./src/config/dbConnect";
import { initializeMiddleware } from "./src/middleware";
import { setupStaticFiles } from "./src/config/static";
import "./src/model/initModels";
import prisma from "./src/config/prisma";

config();

const app = express();
const dbType = (process.env.DB_TYPE || "mongoose").toLowerCase();

if (dbType === "prisma") {
  prisma
    .$connect()
    .then(() => console.log("✅ PostgreSQL (Prisma) connected"))
    .catch((err: any) => console.error("❌ Prisma connection failed:", err));
} else {
  dbConnect();
}

initializeMiddleware(app);
setupStaticFiles(app);
initializeRoutes(app);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "API working properly",
    database: dbType,
    version: "1.0.0",
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`App is running on port ${PORT} using ${dbType}`);
});
