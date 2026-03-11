import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../database/prisma.service";
import { runEmployeeWorkflow } from "./agent-runtime";

@Injectable()
export class WorkflowService {
  constructor(private readonly prisma: PrismaService) {}

  async executeTask(taskId: string, approvalGranted = false) {
    const task = await this.prisma.taskRun.findUnique({
      where: { id: taskId },
      include: { employee: true }
    });

    if (!task) {
      throw new NotFoundException("Task not found");
    }

    const blueprints = task.employee.blueprints as Array<{
      id: string;
      name: string;
      modelPolicy: "QUALITY_FIRST" | "COST_FIRST";
      tools: string[];
      retryLimit: number;
      requiresApproval: boolean;
    }>;

    const blueprint = blueprints[0];
    if (!blueprint) {
      throw new NotFoundException("Employee blueprint not found");
    }

    await this.prisma.taskRun.update({
      where: { id: task.id },
      data: { status: "RUNNING" }
    });

    const result = await runEmployeeWorkflow(
      blueprint,
      {
        taskId: task.id,
        goal: task.goal,
        payload: task.input as Record<string, unknown>,
        approvalGranted
      }
    );

    await this.prisma.executionTrace.createMany({
      data: result.traces.map((trace) => ({
        taskId: task.id,
        step: trace.step,
        status: trace.status,
        model: trace.model,
        tool: trace.tool,
        tokensIn: trace.tokensIn,
        tokensOut: trace.tokensOut,
        estimatedCostUsd: trace.estimatedCostUsd,
        output: trace.output as Prisma.InputJsonValue | undefined
      }))
    });

    const totalTokens = result.traces.reduce((acc, trace) => acc + (trace.tokensIn ?? 0) + (trace.tokensOut ?? 0), 0);
    const totalCost = result.traces.reduce((acc, trace) => acc + (trace.estimatedCostUsd ?? 0), 0);

    await this.prisma.usageMeter.update({
      where: { companyId: task.companyId },
      data: {
        currentCycleTaskCount: { increment: 1 },
        currentCycleTokenCount: { increment: totalTokens },
        currentCycleEstimatedCostUsd: { increment: totalCost }
      }
    });

    return this.prisma.taskRun.update({
      where: { id: task.id },
      data: {
        status: result.waitingApproval ? "WAITING_APPROVAL" : "SUCCEEDED",
        result: result.waitingApproval
          ? undefined
          : (result.finalOutput as Prisma.InputJsonValue)
      },
      include: {
        traces: { orderBy: { createdAt: "asc" } }
      }
    });
  }
}
