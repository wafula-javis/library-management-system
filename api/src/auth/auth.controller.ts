import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
@Post('merge-reading-list')
@UseGuards(JwtAuthGuard)
async mergeReadingList(@Req() req, @Body() body: { books: any[] }) {
  return this.authService.mergeReadingList(req.user.id, body.books);
}