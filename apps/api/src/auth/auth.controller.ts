import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AcceptInviteDto } from "./dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("invite/accept")
  async acceptInvite(@Body() body: AcceptInviteDto) {
    return this.authService.acceptInvite(body);
  }
}
