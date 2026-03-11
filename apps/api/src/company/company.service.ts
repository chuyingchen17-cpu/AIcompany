import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import { CreateCompanyDto, HireEmployeeDto } from "./dto";

@Injectable()
export class CompanyService {
  constructor(private readonly prisma: PrismaService) {}

  async createCompany(input: CreateCompanyDto) {
    const user = await this.prisma.user.findUnique({ where: { id: input.ownerUserId } });
    if (!user) {
      throw new NotFoundException("Owner user not found");
    }

    const company = await this.prisma.company.create({
      data: {
        name: input.name,
        ownerUserId: input.ownerUserId,
        usageMeter: {
          create: {}
        }
      }
    });

    const trialPlan = await this.prisma.subscriptionPlan.findUnique({ where: { code: "TRIAL" } });
    if (trialPlan) {
      await this.prisma.subscription.create({
        data: {
          companyId: company.id,
          planId: trialPlan.id,
          status: "ACTIVE",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 3600 * 1000)
        }
      });
    }

    return company;
  }

  async hireEmployee(companyId: string, input: HireEmployeeDto) {
    const [company, employee] = await Promise.all([
      this.prisma.company.findUnique({
        where: { id: companyId },
        include: { hires: true, subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 } }
      }),
      this.prisma.digitalEmployee.findUnique({ where: { id: input.employeeId } })
    ]);

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (!employee) {
      throw new NotFoundException("Employee not found");
    }

    const activeSub = company.subscriptions[0];
    if (!activeSub) {
      throw new BadRequestException("No subscription found");
    }

    if (company.hires.length >= activeSub.plan.employeeSlots) {
      throw new BadRequestException("Employee slot limit reached for current plan");
    }

    return this.prisma.companyHire.upsert({
      where: {
        companyId_employeeId: {
          companyId,
          employeeId: input.employeeId
        }
      },
      create: {
        companyId,
        employeeId: input.employeeId
      },
      update: {
        status: "ACTIVE"
      }
    });
  }

  async getRoster(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: {
        hires: {
          include: {
            employee: true
          }
        }
      }
    });

    if (!company) {
      throw new NotFoundException("Company not found");
    }

    return company;
  }
}
