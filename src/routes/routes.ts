import { Hono } from "hono";
import authHandler from "../services/handler/authHandler";

export const routes = new Hono()


routes.route('/auth',authHandler)