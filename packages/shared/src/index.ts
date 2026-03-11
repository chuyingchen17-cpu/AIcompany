export type EmployeeType = "CONTENT_STRATEGIST" | "DISTRIBUTION_OPERATOR" | "LEAD_ANALYST";

export interface SkillNode {
  id: string;
  name: string;
  level: number;
  unlocked: boolean;
}

export interface AgentBlueprint {
  id: string;
  name: string;
  modelPolicy: "QUALITY_FIRST" | "COST_FIRST";
  tools: string[];
  retryLimit: number;
  requiresApproval: boolean;
}

export interface DigitalEmployee {
  id: string;
  slug: string;
  name: string;
  avatarUrl: string;
  personality: string;
  specialty: string;
  type: EmployeeType;
  sop: string[];
  kpis: string[];
  skillTree: SkillNode[];
  blueprints: AgentBlueprint[];
}

export interface CompanyRoster {
  companyId: string;
  ownerUserId: string;
  employees: Array<{
    employeeId: string;
    hiredAt: string;
    status: "ACTIVE" | "PAUSED";
  }>;
}

export type TaskStatus =
  | "QUEUED"
  | "RUNNING"
  | "WAITING_APPROVAL"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED";

export interface ExecutionTrace {
  id: string;
  taskId: string;
  step: string;
  status: "STARTED" | "SUCCESS" | "ERROR" | "WAITING_APPROVAL";
  model?: string;
  tool?: string;
  tokensIn?: number;
  tokensOut?: number;
  estimatedCostUsd?: number;
  output?: Record<string, unknown>;
  createdAt: string;
}

export interface TaskRun {
  id: string;
  companyId: string;
  employeeId: string;
  goal: string;
  input: Record<string, unknown>;
  status: TaskStatus;
  result?: Record<string, unknown>;
  traces: ExecutionTrace[];
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: "TRIAL" | "PRO_MONTHLY" | "TEAM";
  name: string;
  monthlyPriceUsd: number;
  taskQuota: number;
  employeeSlots: number;
}

export interface UsageMeter {
  companyId: string;
  currentCycleTaskCount: number;
  currentCycleTokenCount: number;
  currentCycleEstimatedCostUsd: number;
}
