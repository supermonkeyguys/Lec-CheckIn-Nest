import { Module } from '@nestjs/common';
import { SignalingGateway } from './signaling/signaling.gateway';
import { RoomService } from './room/room.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserModule } from 'src/user/user.module';
import { AuthService } from 'src/auth/auth.service';
import { jwtConstants } from 'src/auth/constants';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory:(configService: ConfigService) => ({
        secret: configService.get<string>(jwtConstants.secret),
        signOptions: { expiresIn: '7d' }
      })
    }),
    UserModule,
  ],
  providers: [SignalingGateway, RoomService,AuthService],
  exports: [RoomService]
})
export class WebrtcModule {}
