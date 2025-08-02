import * as bcrypt from "bcrypt";
import { Login, Register } from "../types/auth";
import { prismaService } from "../lib/prisma";

interface LoginResponse {
  user: UserResponse;
  tokens: {
    accessToken: string;
  };
}

export class AuthService {
  async hashPassword(pass: string): Promise<string> {
    return bcrypt.hash(pass, 12);
  }

  async comparePassword(
    plainPassword: string,
    hashedPassword: string
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async create(req: Register): Promise<UserResponse> {
    const existingUser = await prismaService.user.findFirst({
      where: {
        OR: [{ username: req.username }, { email: req.email }],
      },
      select: { id: true },
    });

    if (existingUser) {
      throw new Error("Username or email already exists");
    }

    const hashedPassword = await this.hashPassword(req.password);

    try {
      const user = await prismaService.user.create({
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

      return user;
    } catch (error) {
      throw new Error("Failed to create user");
    }
  }

  async login(req: Login): Promise<LoginResponse> {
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

    // const tokens = this.cookiesService.generateTokens({
    //   username: user.username,
    //   sub: user.id,
    //   role: user.role,
    // });

    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword as UserResponse,
      tokens: {
        accessToken: "",
      },
    };
  }
}
