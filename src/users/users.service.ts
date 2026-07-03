import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { PrismaService } from "../prisma.service";

function auditLogWrite(event: string): Promise<void> {
  return new Promise((resolve) =>
    setTimeout(() => {
      console.log(`[audit] ${event}`);
      resolve();
    }, 50),
  );
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: { email: string; name: string }) {
    const localPrisma = new PrismaClient();
    try {
      const oldUser = await localPrisma.user.findFirst({
        where: { email: data.email },
      });

      if (oldUser)
        throw new BadRequestException(
          `already user with ${data.email} present`,
        );

      const user = await localPrisma.user.create({ data });
      await localPrisma.accountBalance.create({
        data: { userId: user.id, balance: 0 },
      });
      await this.logSignup(user.id);
      return user;
    } finally {
      await localPrisma.$disconnect();
    }
  }

  async findAll() {
    return this.prisma.user.findMany();
  }

  private async logSignup(userId: number) {
    await auditLogWrite(`user ${userId} signed up`);
  }
}
