import { Context } from "hono";

export const auditLog = (c : Context,action: string, userId: number, details: any) => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    action,
    userId,
    details,
    ip: c.req.header('x-forwarded-for') || c.req.header('x-real-ip')
  }));
};