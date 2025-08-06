import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { v2 as cloudinary } from "cloudinary";
import fileUpload from "express-fileupload";
import ngrok from "@ngrok/ngrok";
import authRoutes from "./routes/auth.js";
import startupRoute from "./routes/startup.js";
import investorRoute from "./routes/investor.js";
import messageRoute from "./routes/message.js";
import { Server } from "socket.io";
import MessageService from "./messgaeService.js";

dotenv.config();

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
app.use(bodyParser.json({ limit: "30mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));
app.use(
  cors({
    origin: "*", // Or specify your frontend domain
  })
);
app.use(
  fileUpload({
    useTempFiles: true,
  })
);

const io = new Server(server, {
  cors: {
    origin: "*", // adjust for production
  },
});

const messageService = new MessageService(io);
messageService.handleSocketEvents();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/startup", startupRoute);
app.use("/api/investor", investorRoute);
app.use("/api/message", messageRoute);

// Cloudinary config
cloudinary.config({
  cloud_name: String(process.env.cloudinary_cloud_name),
  api_key: String(process.env.cloudinary_api_key),
  api_secret: String(process.env.cloudinary_api_secret),
});

// MongoDB + Server + Ngrok
mongoose.set("strictQuery", true);

mongoose
  .connect(process.env.MONGODB)
  .then(async () => {
    server.listen(PORT, "0.0.0.0", async () => {
      console.log(`Server is listening on port ${PORT}`);

      // 👇 Start ngrok tunnel *after* server is running
    });
  })
  .catch((error) => console.log("MongoDB connection error:", error.message));
