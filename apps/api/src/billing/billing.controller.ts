import { Body, Controller, Post } from "@nestjs/common";
import { BillingService } from "./billing.service";
import { CheckoutDto } from "./dto";

@Controller("subscriptions")
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post("checkout")
  async checkout(@Body() body: CheckoutDto) {
    return this.billingService.checkout(body);
  }
}
