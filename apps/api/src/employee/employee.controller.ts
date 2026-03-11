import { Controller, Get, Param } from "@nestjs/common";
import { EmployeeService } from "./employee.service";

@Controller("employees")
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Get()
  async listEmployees() {
    return this.employeeService.listEmployees();
  }

  @Get(":id")
  async getEmployee(@Param("id") id: string) {
    return this.employeeService.getEmployee(id);
  }
}
