import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";

@Injectable()
export class EmployeeService {
  constructor(private readonly prisma: PrismaService) {}

  async listEmployees() {
    return this.prisma.digitalEmployee.findMany({ orderBy: { createdAt: "asc" } });
  }

  async getEmployee(id: string) {
    const employee = await this.prisma.digitalEmployee.findUnique({ where: { id } });
    if (!employee) {
      throw new NotFoundException("Employee not found");
    }
    return employee;
  }
}
