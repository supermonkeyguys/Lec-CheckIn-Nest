import { BadRequestException, Body, Controller, Get, HttpException, HttpStatus, Post, Query, Redirect, UploadedFile, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { Public } from 'src/auth/decorators/public.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageFileFilter, storage, } from 'src/common/utils/file-upload.utils';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) { }

    @Public()
    @Post('register')
    async register(@Body() userDto: CreateUserDto) {
        try {
            return await this.userService.create(userDto)
        } catch (err) {
            throw new HttpException(err, HttpStatus.BAD_REQUEST)
        }
    }

    @Public()
    @Post('login')
    @Redirect('/api/auth/login', 307)
    async login() {
        return
    }

    @Get('info')
    async getUserInfo(@CurrentUser() user: any) {
        const userId = user.sub
        return this.userService.getUserInfo(userId)
    }

    @Post('avatar')
    @UseInterceptors(
        FileInterceptor('avatar', {
            storage: storage,
            fileFilter: imageFileFilter,
            limits: { fileSize: 5 * 1024 * 1024 },
        })
    )
    async uploadAvatar(
        @UploadedFile() file: Express.Multer.File,
        @CurrentUser() user: any
    ) {
        const userId = user.sub
        const avatarUrl = `http://localhost:8080/avatar/${file.filename}`

        const updatedUser = await this.userService.updateAvatar(userId, avatarUrl);

        return {
            message: '上传成功',
            avatarUrl: updatedUser.avatarUrl
        }
    }

    @Get('checkInState')
    async getCurrentCheckInState(
        @CurrentUser() user: any
    ) {
        return this.userService.getCurrentCheckInState(user.sub)
    }

    @Post('info')
    async updateUserInfo(
        @CurrentUser() user: any,
        @Body() updateDto: { nickname: string }
    ) {
        const { nickname } = updateDto
        const userId = user.sub
        return this.userService.updateUserInfo(userId, nickname)
    }

    @Get('group')
    async getUserGroup(@Query() grade: string) {
        return await grade !== 'all'
            ? this.userService.findByGrade(grade)
            : this.userService.findAll()
    }

    @Get('setting')
    async getSetting(
        @CurrentUser() user: any,
    ) {
        const userId = user.sub
        const setting = await this.userService.getSetting(userId)

        return {
            message: '获取成功',
            setting,
        }
    }

    @Post('setting')
    async updateSetting(
        @CurrentUser() user: any,
        @Body() settingDto: UpdateSettingDto
    ) {
        console.log(settingDto)
        const userId = user.sub
        const updatedSetting = await this.userService.updateSetting(userId, settingDto)

        return {
            message: '设置更新成功',
            updatedSetting
        }
    }

    @Get('members')
    async getAllMembers(@Query('grade') grade: string) {
        return await this.userService.getMembersInfo(grade)
    }
} 