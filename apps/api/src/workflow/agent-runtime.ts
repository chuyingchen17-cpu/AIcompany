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

export interface AgentBlueprint {
  id: string;
  name: string;
  modelPolicy: "QUALITY_FIRST" | "COST_FIRST";
  tools: string[];
  retryLimit: number;
  requiresApproval: boolean;
}

export interface ExecutionTraceDraft {
  step: string;
  status: "STARTED" | "SUCCESS" | "ERROR" | "WAITING_APPROVAL";
  model?: string;
  tool?: string;
  tokensIn?: number;
  tokensOut?: number;
  estimatedCostUsd?: number;
  output?: Record<string, unknown>;
}

export interface WorkflowContext {
  taskId: string;
  goal: string;
  payload: Record<string, unknown>;
  approvalGranted?: boolean;
}

export interface WorkflowResult {
  finalOutput: Record<string, unknown>;
  traces: ExecutionTraceDraft[];
  waitingApproval: boolean;
}

class RouterGateway {
  async run(input: LlmGatewayInput): Promise<LlmGatewayOutput> {
    const model = input.preference === "QUALITY_FIRST" ? "openai:gpt-4.1" : "qwen:qwen-plus";

    return {
      model,
      text: `Simulated response for: ${input.prompt.slice(0, 160)}`,
      tokensIn: 220,
      tokensOut: 360,
      estimatedCostUsd: input.preference === "QUALITY_FIRST" ? 0.024 : 0.010
    };
  }
}

export async function runEmployeeWorkflow(
  blueprint: AgentBlueprint,
  context: WorkflowContext
): Promise<WorkflowResult> {
  const gateway = new RouterGateway();
  const traces: ExecutionTraceDraft[] = [];

  traces.push({
    step: `${blueprint.name}:plan`,
    status: "STARTED"
  });

  const planning = await gateway.run({
    prompt: `Goal: ${context.goal}. Input: ${JSON.stringify(context.payload)}`,
    preference: blueprint.modelPolicy
  });

  traces.push({
    step: `${blueprint.name}:plan`,
    status: "SUCCESS",
    model: planning.model,
    tokensIn: planning.tokensIn,
    tokensOut: planning.tokensOut,
    estimatedCostUsd: planning.estimatedCostUsd,
    output: { plan: planning.text }
  });

  if (blueprint.requiresApproval && !context.approvalGranted) {
    traces.push({
      step: `${blueprint.name}:approval_gate`,
      status: "WAITING_APPROVAL",
      output: { reason: "Human approval required before publish" }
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
    step: `${blueprint.name}:execute`,
    status: "SUCCESS",
    model: execution.model,
    tokensIn: execution.tokensIn,
    tokensOut: execution.tokensOut,
    estimatedCostUsd: execution.estimatedCostUsd,
    output: { content: execution.text }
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
