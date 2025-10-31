import { Injectable } from '@nestjs/common';
import { kMaxLength } from 'buffer';

interface UserInfo {
    id: string,
    nickname: string,
    username: string,
    avatarUrl?: string,
    grade: string
}

interface RoomUser {
    socketId: string,
    user: UserInfo,
    roomId: string,
}


@Injectable()
export class RoomService {
    private socketToUser = new Map<string, RoomUser>()
    private rooms = new Map<string, Set<string>>()

    joinRoom(socketId: string, roomId: string, user: UserInfo) {
        this.socketToUser.set(socketId, { socketId, user, roomId })

        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId,new Set()) 
        }
        this.rooms.get(roomId)?.add(socketId)
    }

    leaveRoom(socketId: string) {
        const roomUser = this.socketToUser.get(socketId)

        if(roomUser) {
            const room = this.rooms.get(roomUser.roomId) 
            if (room) {
                room.delete(socketId)
                if (room.size === 0) {
                    this.rooms.delete(roomUser.roomId)
                }
            }
            this.socketToUser.delete(socketId)
        } 
    }

    getRoomUsers(roomId: string):RoomUser[] {
        const socketIds = this.rooms.get(roomId)
        if(!socketIds) return []

        return Array.from(socketIds)
            .map(id => this.socketToUser.get(id))
            .filter(Boolean) as RoomUser[]
    }
    
    getUserRoom(socketId:string):string | null {
        return this.socketToUser.get(socketId)?.roomId || null
    }

    findSocketByUserId(userId:string): string | null {
        for(const [socketId, roomUser]  of this.socketToUser) {
            if(roomUser.user.id === userId) {
                return socketId
            }
        }
        return null
    }

    getRoomCount(roomId:string):number {
        return this.rooms.get(roomId)?.size || 0
    }

    getUserInfo(socketId: string): UserInfo | null {
        return this.socketToUser.get(socketId)?.user || null
    }
}
