import express from "express";
import { getinvestor, getInvestorDashboard } from "../controller/investor.js";

const routes = express.Router();

routes.get("/get", getinvestor);
routes.get("/getvendordashboardata/:id", getInvestorDashboard);

export default routes;
