import express from "express";
import { getstartup } from "../controller/startup.js";
import { getuserById } from "../controller/startup.js";

const routes = express.Router();

routes.get("/get", getstartup);
routes.get("/getUser/:id", getuserById);

export default routes;
