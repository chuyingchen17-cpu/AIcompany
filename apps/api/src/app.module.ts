import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { BullModule } from "@nestjs/bullmq";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./auth/auth.module";
import { EmployeeModule } from "./employee/employee.module";
import { CompanyModule } from "./company/company.module";
import { TaskModule } from "./task/task.module";
import { WorkflowModule } from "./workflow/workflow.module";
import { BillingModule } from "./billing/billing.module";
import { WebhooksModule } from "./webhooks/webhooks.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: {
        url: process.env.REDIS_URL ?? "redis://localhost:6379"
      }
    }),
    DatabaseModule,
    AuthModule,
    EmployeeModule,
    CompanyModule,
    WorkflowModule,
    TaskModule,
    BillingModule,
    WebhooksModule
  ]
})
export class AppModule {}
