import { BadRequestException } from "@nestjs/common";
import { AuthService } from "./auth.service";

describe("AuthService", () => {
  it("accepts valid invite token", async () => {
    const prisma = {
      inviteToken: {
        findUnique: jest.fn().mockResolvedValue({
          id: "inv_1",
          token: "abc",
          usedAt: null,
          expiresAt: new Date(Date.now() + 60_000)
        }),
        update: jest.fn().mockResolvedValue({})
      },
      user: {
        upsert: jest.fn().mockResolvedValue({ id: "u1", email: "founder@example.com", displayName: "Founder" })
      }
    } as any;

    const service = new AuthService(prisma);
    const result = await service.acceptInvite({ token: "abc", email: "founder@example.com", displayName: "Founder" });

    expect(result.accessToken).toContain("demo-token-");
    expect(prisma.inviteToken.update).toHaveBeenCalled();
  });

  it("rejects used token", async () => {
    const prisma = {
      inviteToken: {
        findUnique: jest.fn().mockResolvedValue({
          id: "inv_1",
          token: "abc",
          usedAt: new Date(),
          expiresAt: new Date(Date.now() + 60_000)
        })
      },
      user: {
        upsert: jest.fn()
      }
    } as any;

    const service = new AuthService(prisma);

    await expect(
      service.acceptInvite({ token: "abc", email: "founder@example.com", displayName: "Founder" })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
