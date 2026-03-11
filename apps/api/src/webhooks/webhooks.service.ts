import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../database/prisma.service";
import { BillingService } from "../billing/billing.service";
import { PaymentWebhookDto } from "./dto";

@Injectable()
export class WebhooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly billingService: BillingService
  ) {}

  async handlePaymentEvent(input: PaymentWebhookDto) {
    const existing = await this.prisma.paymentEvent.findUnique({
      where: { externalEventId: input.eventId }
    });

    if (existing) {
      return { idempotent: true, event: existing };
    }

    const event = await this.prisma.paymentEvent.create({
      data: {
        provider: input.provider,
        externalEventId: input.eventId,
        companyId: input.companyId,
        amountUsd: input.amountUsd,
        status: input.type === "payment.succeeded" ? "SUCCESS" : "FAILED",
        payload: input.payload as Prisma.InputJsonValue
      }
    });

    if (input.type === "payment.succeeded" && input.companyId && input.planCode) {
      await this.billingService.activatePlan(input.companyId, input.planCode);
    }

    return { idempotent: false, event };
  }
}
