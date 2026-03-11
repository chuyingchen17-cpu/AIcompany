import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { AcceptInviteDto } from "./dto";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async acceptInvite(input: AcceptInviteDto) {
    const invite = await this.prisma.inviteToken.findUnique({ where: { token: input.token } });

    if (!invite) {
      throw new BadRequestException("Invalid invite token");
    }
    if (invite.usedAt) {
      throw new BadRequestException("Invite token already used");
    }
    if (invite.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException("Invite token expired");
    }

    const user = await this.prisma.user.upsert({
      where: { email: input.email },
      create: { email: input.email, displayName: input.displayName },
      update: { displayName: input.displayName }
    });

    await this.prisma.inviteToken.update({
      where: { id: invite.id },
      data: { usedAt: new Date() }
    });

    return {
      user,
      accessToken: `demo-token-${user.id}`
    };
  }
}
