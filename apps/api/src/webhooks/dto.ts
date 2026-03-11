import { IsNumber, IsObject, IsOptional, IsString } from "class-validator";

export class PaymentWebhookDto {
  @IsString()
  provider!: string;

  @IsString()
  eventId!: string;

  @IsString()
  type!: string;

  @IsOptional()
  @IsString()
  companyId?: string;

  @IsOptional()
  @IsString()
  planCode?: string;

  @IsNumber()
  amountUsd!: number;

  @IsObject()
  payload!: Record<string, unknown>;
}
