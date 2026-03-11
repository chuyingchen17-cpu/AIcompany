import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../database/prisma.service";
import { CreateTaskDto } from "./dto";
import { WorkflowService } from "../workflow/workflow.service";

@Injectable()
export class TaskService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflowService: WorkflowService
  ) {}

  async createTask(input: CreateTaskDto) {
    const [company, employee, subscription] = await Promise.all([
      this.prisma.company.findUnique({ where: { id: input.companyId }, include: { usageMeter: true } }),
      this.prisma.digitalEmployee.findUnique({ where: { id: input.employeeId } }),
      this.prisma.subscription.findFirst({
        where: { companyId: input.companyId, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: { plan: true }
      })
    ]);

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (!employee) {
      throw new NotFoundException("Employee not found");
    }
    if (!subscription) {
      throw new BadRequestException("No active subscription");
    }

    const used = company.usageMeter?.currentCycleTaskCount ?? 0;
    if (used >= subscription.plan.taskQuota) {
      throw new BadRequestException("Task quota exceeded");
    }

    const task = await this.prisma.taskRun.create({
      data: {
        companyId: input.companyId,
        employeeId: input.employeeId,
        goal: input.goal,
        input: input.input as Prisma.InputJsonValue
      }
    });

    return this.workflowService.executeTask(task.id);
  }

  async getTask(taskId: string) {
    const task = await this.prisma.taskRun.findUnique({
      where: { id: taskId },
      include: {
        employee: true,
        traces: { orderBy: { createdAt: "asc" } }
      }
    });

    if (!task) {
      throw new NotFoundException("Task not found");
    }

    return task;
  }

  async approveTask(taskId: string) {
    const task = await this.prisma.taskRun.findUnique({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException("Task not found");
    }

    if (task.status !== "WAITING_APPROVAL") {
      throw new BadRequestException("Task is not waiting for approval");
    }

    return this.workflowService.executeTask(taskId, true);
  }
}
