import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RoomService } from '../room/room.service';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { AuthService } from 'src/auth/auth.service';
import { jwtConstants } from 'src/auth/constants';

@WebSocketGateway({
  namespace: '/signaling',
  cors: {
    origin: '*',
  },
})
@WebSocketGateway()
export class SignalingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server

  constructor(
    private readonly roomService: RoomService,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) { }

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth.token ||
        client.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        console.log('无 token')
        client.disconnect()
        return
      }

      console.log(1)
      const payload = this.jwtService.verify(token, jwtConstants)
      console.log("payload:",payload)
      const userId = payload.sub

      const user = await this.userService.findByUserId(userId)

      if (!user) {
        console.log('不存在该用户')
        client.disconnect()
        return
      }

      client.data.user = {
        id: user._id.toString(),
        username: user.username,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        grade: user.grade,
      }

      console.log(`客户端连接：${client.id}`)
    } catch (err) {
      console.log(err)
    }
  }

  handleDisconnect(client: Socket) {
    const user = client.data
    console.log(`客户端断开连接: ${user}`)
    this.roomService.leaveRoom(client.id)

    const roomId = this.roomService.getUserRoom(client.id)
    if (roomId) {
      client.to(roomId).emit('user-left', {
        userId: client.id,
        user: client.data.user
      })
    }
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string }
  ) {
    const user = client.data.user

    if (!user) {
      client.emit('error', { message: '未认证' })
      return
    }

    const { roomId } = data

    // 记录加入
    this.roomService.joinRoom(client.id, roomId, user)

    // 加入房间
    client.join(roomId)

    // 获取现有用户
    const existingUsers = this.roomService.getRoomUsers(roomId)
      .filter(u => u.socketId !== client.id)

    // 通知其他用户
    client.emit('room-joined', {
      roomId,
      users: existingUsers,
    })


    client.to(roomId).emit('user-joined', {
      socketId: client.id,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl
      }
    })

    console.log(`👤 ${user.nickname} 加入房间 ${roomId}`);
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
  ) {
    const roomId = this.roomService.getUserRoom(client.id)

    if (roomId) {
      this.roomService.leaveRoom(client.id)
      client.leave(roomId)

      client.to(roomId).emit('user-left', { userId: client.id })

      console.log(`👋 用户 ${client.id} 离开房间 ${roomId}`);
    }
  }

  @SubscribeMessage('offer')
  handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { to: string, offer: RTCSessionDescriptionInit }
  ) {
    console.log(`转发 offer: ${client.id} -> ${data.to}`)

    this.server.to(data.to).emit('offer', {
      from: client.id,
      offer: data.offer
    })
  }

  @SubscribeMessage('answer')
  handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { to: string, answer: RTCSessionDescriptionInit }
  ) {
    console.log(`转发 answer: ${client.id} -> ${data.to}`)

    this.server.to(data.to).emit('answer', {
      from: client.id,
      answer: data.answer,
    })
  }

  @SubscribeMessage('ice-candidate')
  handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { to: string, candidate: RTCSessionDescriptionInit }
  ) {
    this.server.to(data.to).emit('ice-candidate', {
      from: client.id,
      candidate: data.candidate
    })
  }

}
