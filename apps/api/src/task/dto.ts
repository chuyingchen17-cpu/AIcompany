import { IsObject, IsString } from "class-validator";

export class CreateTaskDto {
  @IsString()
  companyId!: string;

  @IsString()
  employeeId!: string;

  @IsString()
  goal!: string;

  @IsObject()
  input!: Record<string, unknown>;
}
