import express from "express";
import { getChatContacts } from "../controller/message.js";

const routes = express.Router();

routes.get("/user-message/:userId", getChatContacts);

export default routes;
