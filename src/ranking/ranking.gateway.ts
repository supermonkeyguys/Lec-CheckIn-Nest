import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { RankingService } from './ranking.service';
import { RankingQueryDto, SortBy } from './dto/ranking-query.dto';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  }
})
export class RankingGateway {
  constructor(private rankingService: RankingService) { }

  @WebSocketServer()
  server: Server

  @SubscribeMessage('getRanking')
  async handleGetRanking(
    @MessageBody() query: RankingQueryDto,
    @ConnectedSocket() client: Socket
  ) {
    try {
      const data = await this.rankingService.getRanking(query)
      client.emit('rankingData', { ...query, data })
    } catch (err) {
      client.emit('error', { message: "获取失败" })
    }
  }

  async broadcastUpdate(query: RankingQueryDto) {
    try {
      const data = await this.rankingService.getRanking(query);
      // console.log(data)
      this.server.emit('rankingUpdated', { data, ...query })
    } catch (error) {
      console.log(error)
      console.log('广播更新失败')
    }
  }

  async handleIntervalUpdate() {
    const data = await this.rankingService.getRanking({
      timeRange: "day",
      sortBy: SortBy.DURATION
    })
    this.server.emit('rankingUpdate',data)
  }

  onModuleInit() {
    setInterval(() => this.handleIntervalUpdate(), 60 * 1000)
  }
} 
