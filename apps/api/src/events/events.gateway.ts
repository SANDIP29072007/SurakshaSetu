import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.WEB_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true,
  },
})
export class EventsGateway {
  @WebSocketServer()
  server!: Server;

  emitNotification(userId: string, payload: unknown) {
    this.server?.emit(`notification:${userId}`, payload);
  }

  emitClaimUpdate(claimRef: string, payload: unknown) {
    this.server?.emit(`claim:${claimRef}`, payload);
  }
}

