import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { CheckoutDto } from "./dto";

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(input: CheckoutDto) {
    const [company, plan] = await Promise.all([
      this.prisma.company.findUnique({ where: { id: input.companyId } }),
      this.prisma.subscriptionPlan.findUnique({ where: { code: input.planCode } })
    ]);

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (!plan) {
      throw new NotFoundException("Subscription plan not found");
    }
    if (plan.code === "TRIAL") {
      throw new BadRequestException("Trial is auto-assigned at company creation");
    }

    const sessionId = `checkout_${company.id}_${plan.code}_${Date.now()}`;

    return {
      provider: "demo-pay",
      sessionId,
      checkoutUrl: `https://pay.example.com/checkout/${sessionId}`,
      amountUsd: plan.monthlyPriceUsd
    };
  }

  async activatePlan(companyId: string, planCode: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { code: planCode } });
    if (!plan) {
      throw new NotFoundException("Plan not found");
    }

    await this.prisma.subscription.updateMany({
      where: { companyId, status: "ACTIVE" },
      data: { status: "INACTIVE" }
    });

    return this.prisma.subscription.create({
      data: {
        companyId,
        planId: plan.id,
        status: "ACTIVE",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000)
      },
      include: { plan: true }
    });
  }
}
