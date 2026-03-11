import { Body, Controller, Headers, Post } from "@nestjs/common";
import { WebhooksService } from "./webhooks.service";
import { PaymentWebhookDto } from "./dto";

@Controller("webhooks")
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post("payment")
  async paymentWebhook(
    @Headers("x-signature") signature: string,
    @Body() body: PaymentWebhookDto
  ) {
    if (!signature) {
      return { accepted: false, reason: "Missing signature" };
    }

    const accepted = signature.startsWith("demo-");
    if (!accepted) {
      return { accepted: false, reason: "Invalid signature" };
    }

    const result = await this.webhooksService.handlePaymentEvent(body);
    return { accepted: true, ...result };
  }
}
