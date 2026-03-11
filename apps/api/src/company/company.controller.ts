import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CompanyService } from "./company.service";
import { CreateCompanyDto, HireEmployeeDto } from "./dto";

@Controller("companies")
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Post()
  async createCompany(@Body() body: CreateCompanyDto) {
    return this.companyService.createCompany(body);
  }

  @Post(":id/hire")
  async hireEmployee(@Param("id") companyId: string, @Body() body: HireEmployeeDto) {
    return this.companyService.hireEmployee(companyId, body);
  }

  @Get(":id")
  async getCompany(@Param("id") companyId: string) {
    return this.companyService.getRoster(companyId);
  }
}
