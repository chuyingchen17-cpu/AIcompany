import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { TaskService } from "./task.service";
import { CreateTaskDto } from "./dto";

@Controller("tasks")
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async createTask(@Body() body: CreateTaskDto) {
    return this.taskService.createTask(body);
  }

  @Get(":id")
  async getTask(@Param("id") id: string) {
    return this.taskService.getTask(id);
  }

  @Post(":id/approve")
  async approveTask(@Param("id") id: string) {
    return this.taskService.approveTask(id);
  }
}
