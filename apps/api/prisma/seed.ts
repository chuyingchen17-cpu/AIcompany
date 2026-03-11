import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.subscriptionPlan.createMany({
    data: [
      { code: "TRIAL", name: "Free Trial", monthlyPriceUsd: 0, taskQuota: 60, employeeSlots: 1 },
      { code: "PRO_MONTHLY", name: "Pro Monthly", monthlyPriceUsd: 49, taskQuota: 1000, employeeSlots: 5 },
      { code: "TEAM", name: "Team", monthlyPriceUsd: 199, taskQuota: 5000, employeeSlots: 20 }
    ],
    skipDuplicates: true
  });

  await prisma.digitalEmployee.createMany({
    data: [
      {
        slug: "content-strategist-luna",
        name: "Luna",
        avatarUrl: "https://cdn.example.com/avatars/luna.png",
        personality: "Strategic, concise, trend-sensitive",
        specialty: "Campaign narrative and content planning",
        type: "CONTENT_STRATEGIST",
        sop: ["Analyze audience", "Generate campaign themes", "Create weekly plan"],
        kpis: ["Content CTR", "Publishing consistency", "Campaign reach"],
        skillTree: [
          { id: "s1", name: "Trend Spotting", level: 2, unlocked: true },
          { id: "s2", name: "Topic Clustering", level: 1, unlocked: true },
          { id: "s3", name: "Editorial Calendar", level: 1, unlocked: false }
        ],
        blueprints: [
          {
            id: "bp-luna-main",
            name: "Luna Core Planner",
            modelPolicy: "QUALITY_FIRST",
            tools: ["web_research", "keyword_analyzer"],
            retryLimit: 2,
            requiresApproval: false
          }
        ]
      },
      {
        slug: "distribution-operator-aria",
        name: "Aria",
        avatarUrl: "https://cdn.example.com/avatars/aria.png",
        personality: "Action-oriented, channel-aware, execution-focused",
        specialty: "Multi-channel distribution and scheduling",
        type: "DISTRIBUTION_OPERATOR",
        sop: ["Select channels", "Craft variants", "Schedule and publish"],
        kpis: ["Publish throughput", "Channel engagement", "Conversion uplift"],
        skillTree: [
          { id: "s1", name: "Platform Adaptation", level: 2, unlocked: true },
          { id: "s2", name: "Posting Windows", level: 2, unlocked: true },
          { id: "s3", name: "Auto Re-purpose", level: 1, unlocked: false }
        ],
        blueprints: [
          {
            id: "bp-aria-main",
            name: "Aria Publisher",
            modelPolicy: "COST_FIRST",
            tools: ["scheduler", "social_publisher"],
            retryLimit: 3,
            requiresApproval: true
          }
        ]
      },
      {
        slug: "lead-analyst-kai",
        name: "Kai",
        avatarUrl: "https://cdn.example.com/avatars/kai.png",
        personality: "Analytical, skeptical, metric-driven",
        specialty: "Lead quality analysis and channel insights",
        type: "LEAD_ANALYST",
        sop: ["Collect signal", "Score leads", "Recommend actions"],
        kpis: ["MQL rate", "Lead velocity", "Acquisition cost"],
        skillTree: [
          { id: "s1", name: "Lead Scoring", level: 2, unlocked: true },
          { id: "s2", name: "Attribution Insight", level: 1, unlocked: true },
          { id: "s3", name: "Anomaly Alerts", level: 1, unlocked: false }
        ],
        blueprints: [
          {
            id: "bp-kai-main",
            name: "Kai Analyzer",
            modelPolicy: "QUALITY_FIRST",
            tools: ["crm_reader", "sheet_writer"],
            retryLimit: 2,
            requiresApproval: false
          }
        ]
      }
    ],
    skipDuplicates: true
  });

  await prisma.inviteToken.create({
    data: {
      token: "invite-demo-2026",
      email: "founder@example.com",
      expiresAt: new Date("2027-01-01T00:00:00.000Z")
    }
  }).catch(() => undefined);

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
