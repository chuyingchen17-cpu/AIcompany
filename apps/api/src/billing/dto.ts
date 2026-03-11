import { IsString } from "class-validator";

export class CheckoutDto {
  @IsString()
  companyId!: string;

  @IsString()
  planCode!: string;
}
