import { HTTPException } from "hono/http-exception";
import { prismaService } from "../../lib/prisma";
import { Register } from "../../types/auth";

export class UserService {
  async findByUsername(username: string): Promise<UserResponse | null> {
    try {
      const user = await prismaService.user.findUnique({
        where: { username },
        select: {
          id: true,
          username: true,
          name: true,
          role: true,
          email: true,
          createdAt: true,
        },
      });

      if (!user) {
      throw new HTTPException(404,{message : "User not found"});
      }

      return user;
    } catch (error) {
      throw new HTTPException(404,{message : "User not found"});
    }
  }

  async findById(id: string): Promise<UserResponse | null> {
    const user = await prismaService.user.findUnique({
      where: { id },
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
  }

  async deleteUser(id: string): Promise<void> {
    try {
      await prismaService.user.delete({
        where: { id },
      });
    } catch (error) {
      throw new HTTPException(404,{message : "User not found"});
    }
  }

  async update(
    id: string,
    req: Omit<Register, "password">
  ): Promise<UserResponse> {
    try {
      const updatedUser = await prismaService.user.update({
        where: { id },
        data: {
          name: req.name,
          username: req.username,
          email: req.email,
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

      return updatedUser;
    } catch (error) {
      throw new HTTPException(400,{message : "User not found or update failed"});
    }
  }
}
