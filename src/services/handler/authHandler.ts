import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AuthService } from "../repository/auth";
import { loginSchema, registerSchema } from "../../schemas/auth";
import { ResponseHelper } from "../../lib/response";
import { authHelpers } from "../../config/cookie.config";
import { sign } from "hono/jwt";
import { JWT_SECRET } from "../../constants/constants";
import { authMiddleware } from "../../middleware/auth.middleware";

export const authService = new AuthService();
const authHandler = new Hono();

authHandler.post(
  "/register",
  zValidator("json", registerSchema, (result, c) => {
    if (!result.success) {
      const response = ResponseHelper.error(
        400,
        "Something Went Wrong",
        result.error instanceof Error
          ? result.error
          : new Error(String(result.error))
      );
      return c.json(response, 500);
    }
  }),
  async (c) => {
    try {
      const { email, password, name, username } = c.req.valid("json");

      const result = await authService.create({
        email,
        name,
        password,
        username,
      });

      const response = ResponseHelper.success(
        200,
        "Users retrieved successfully",
        result /*  */
      );

      return c.json(response);
    } catch (err) {
      const response = ResponseHelper.error(
        500,
        "Internal Server Error",
        err instanceof Error ? err : new Error(String(err))
      );
      return c.json(response, 500);
    }
  }
);

authHandler.post(
  "/login",
  zValidator("json", loginSchema, (result, c) => {
    if (!result.success) {
      const response = ResponseHelper.error(
        400,
        "Something Went Wrong",
        result.error instanceof Error
          ? result.error
          : new Error(String(result.error))
      );
      return c.json(response, 500);
    }
  }),
  async (c) => {
    try {
      const { username, password } = c.req.valid("json");

      const result = await authService.login({
        username,
        password,
      });

      const token = await sign(
        {
          userId: result.id,
          username: result.username,
          role: result.role,
        },
        JWT_SECRET as string
      );
      authHelpers.setAuthCookie(c, token);

      const response = ResponseHelper.success(
        200,
        "Login successfully",
        result
      );

      return c.json(response);
    } catch (err) {
      const response = ResponseHelper.error(
        500,
        "Internal Server Error",
        err instanceof Error ? err : new Error(String(err))
      );
      return c.json(response, 500);
    }
  }
);

authHandler.get('/me',authMiddleware,async(c) => {
  try {
    const userKey = c.get('jwtPayload') 
    const result = await authService.getProfile(userKey.username as string)
       const response = ResponseHelper.success(
        200,
        "Get Profile successfully",
        result
      );

      return c.json(response);
  } catch (err) {
     const response = ResponseHelper.error(
        500,
        "Internal Server Error",
        err instanceof Error ? err : new Error(String(err))
      );
      return c.json(response, 500);
  }
})

export default authHandler;
