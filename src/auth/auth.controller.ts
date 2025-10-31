import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { CreateUserDto } from 'src/user/dto/create-user.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Public()
    @Post('login')
    async login(@Body() userInfo: CreateUserDto) {
        const { username, password } = userInfo
        return await this.authService.signIn(username, password)
    }

    @Public()
    @Get('verify')
    verify(@Headers('Authorization') auth: string) {
        const token = auth.replace('Bearer ', '').trim();
        if (!token) throw new UnauthorizedException('Invalid Authorization format');
        const valid = this.authService.verifyToken(token)
        if (!valid) {
            throw new UnauthorizedException('Token is invalid or expired');
        }
        return { valid: true , username: 'LecMember' }
    }
}
