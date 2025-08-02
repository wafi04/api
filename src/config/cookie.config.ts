import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { NODE_ENV } from "../constants/constants";

export const authHelpers = {
  setAuthCookie: (c: any, token: string) => {
    setCookie(c, "tapaksuciaccess", token, {
      httpOnly: true,
      secure: NODE_ENV === "production",
      sameSite: NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
  },

  getAuthToken: (c: any): string | undefined => {
    return getCookie(c, "tapaksuciaccess");
  },

  clearAuthCookie: (c: any) => {
    deleteCookie(c, "tapaksuciaccess", {
      path: "/",
      secure: NODE_ENV === "production",
      sameSite: NODE_ENV === "production" ? "None" : "Lax",
    });
  }
};