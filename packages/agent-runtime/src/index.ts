import { AgentBlueprint, ExecutionTrace } from "@ai-company/shared";

export interface LlmGatewayInput {
  prompt: string;
  preference: "QUALITY_FIRST" | "COST_FIRST";
}

export interface LlmGatewayOutput {
  model: string;
  text: string;
  tokensIn: number;
  tokensOut: number;
  estimatedCostUsd: number;
}

export interface LlmGateway {
  run(input: LlmGatewayInput): Promise<LlmGatewayOutput>;
}

export class RouterGateway implements LlmGateway {
  async run(input: LlmGatewayInput): Promise<LlmGatewayOutput> {
    const model = input.preference === "QUALITY_FIRST" ? "openai:gpt-4.1" : "qwen:qwen-plus";
    const base = input.prompt.slice(0, 160);

    return {
      model,
      text: `Simulated response for: ${base}`,
      tokensIn: 220,
      tokensOut: 360,
      estimatedCostUsd: input.preference === "QUALITY_FIRST" ? 0.024 : 0.010
    };
  }
}

export interface WorkflowContext {
  taskId: string;
  goal: string;
  payload: Record<string, unknown>;
  approvalGranted?: boolean;
}

export interface WorkflowResult {
  finalOutput: Record<string, unknown>;
  traces: ExecutionTrace[];
  waitingApproval: boolean;
}

export async function runEmployeeWorkflow(
  blueprint: AgentBlueprint,
  context: WorkflowContext,
  gateway: LlmGateway = new RouterGateway()
): Promise<WorkflowResult> {
  const traces: ExecutionTrace[] = [];
  const now = new Date().toISOString();

  traces.push({
    id: cryptoId(),
    taskId: context.taskId,
    step: `${blueprint.name}:plan`,
    status: "STARTED",
    createdAt: now
  });

  const planning = await gateway.run({
    prompt: `Goal: ${context.goal}. Input: ${JSON.stringify(context.payload)}`,
    preference: blueprint.modelPolicy
  });

  traces.push({
    id: cryptoId(),
    taskId: context.taskId,
    step: `${blueprint.name}:plan`,
    status: "SUCCESS",
    model: planning.model,
    tokensIn: planning.tokensIn,
    tokensOut: planning.tokensOut,
    estimatedCostUsd: planning.estimatedCostUsd,
    output: { plan: planning.text },
    createdAt: new Date().toISOString()
  });

  if (blueprint.requiresApproval && !context.approvalGranted) {
    traces.push({
      id: cryptoId(),
      taskId: context.taskId,
      step: `${blueprint.name}:approval_gate`,
      status: "WAITING_APPROVAL",
      output: { reason: "Human approval required before publish" },
      createdAt: new Date().toISOString()
    });

    return {
      waitingApproval: true,
      finalOutput: {},
      traces
    };
  }

  const execution = await gateway.run({
    prompt: `Execute plan for ${context.goal}. Plan: ${planning.text}`,
    preference: blueprint.modelPolicy
  });

  traces.push({
    id: cryptoId(),
    taskId: context.taskId,
    step: `${blueprint.name}:execute`,
    status: "SUCCESS",
    model: execution.model,
    tokensIn: execution.tokensIn,
    tokensOut: execution.tokensOut,
    estimatedCostUsd: execution.estimatedCostUsd,
    output: { content: execution.text },
    createdAt: new Date().toISOString()
  });

  return {
    waitingApproval: false,
    finalOutput: {
      summary: execution.text,
      model: execution.model
    },
    traces
  };
}

function cryptoId(): string {
  return Math.random().toString(36).slice(2, 12);
}
