import * as bcrypt from "bcryptjs";
import { Login, Register } from "../../types/auth";
import { prismaService } from "../../lib/prisma";
import { HTTPException } from "hono/http-exception";
import { UserService } from "./users";

export class AuthService {
  async hashPassword(pass: string): Promise<string> {
    return bcrypt.hash(pass, 10);
  }

  async comparePassword(
    plainPassword: string,
    hashedPassword: string
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async create(req: Register): Promise<UserResponse> {
      const hashedPassword = await this.hashPassword(req.password);

    try {
      const result = await prismaService.$transaction(async (tx) => {
        // Check if user exists in a single query
        const existingUser = await tx.user.findFirst({
          where: {
            OR: [
              { username: req.username },
              { email: req.email }
            ]
          },
          select: { id: true }
        });

        if (existingUser) {
          throw new HTTPException(400, {
            message: "Username or email already exists",
          });
        }

        // Create user
        return tx.user.create({
          data: {
            username: req.username,
            password: hashedPassword,
            name: req.name,
            email: req.email,
            role: "MEMBER",
          },
          select: {
            id: true,
            username: true,
            name: true,
            role: true,
            email: true,
            createdAt: true,
          },
        });
      });

      return result;
    } catch (error) {
      if (error instanceof HTTPException) {
        throw error;
      }
      throw new HTTPException(400, { message: "Failed to Register" });
    }
  }

  async login(req: Login): Promise<UserResponse> {
    const user = await prismaService.user.findUnique({
      where: { username: req.username },
    });

    if (!user || !user.password) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await this.comparePassword(
      req.password,
      user.password
    );
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    const { password, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }


  async getProfile(username : string) {
    const userService = await new UserService()
    return userService.findByUsername(username)
  }
}
