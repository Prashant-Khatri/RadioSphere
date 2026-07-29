import express, { NextFunction } from 'express'
import { createServer } from 'node:http'
import { Server, Socket } from 'socket.io'
import { joinStation, leaveStation, onDisconnect } from '../controllers/station.controllers'
import { sendMessage } from '../controllers/messages.controllers'
import { createClerkClient, verifyToken } from '@clerk/express'

const FRONTEND_URL = 'http://localhost:3000'

const app = express()
const server = createServer(app)

const clerkClient=createClerkClient({
    secretKey : process.env.CLERK_SECRET_KEY
})

const io = new Server(server, {
    cors: {
        origin: [FRONTEND_URL],
        methods: ['GET', 'POST'],
        allowedHeaders: ["Authorization", "Content-Type"],
        credentials: true,
    }
})

io.use(async (socket : Socket, next) => {
    try {
      const rawToken = socket.handshake.auth?.token;
      const token = rawToken?.replace('Bearer ', '');

      if (!token) {
        socket.data.user = null; // Guest user
        return next();
      }

      const claims = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY
      });

      const user = await clerkClient.users.getUser(claims.sub);

      const displayName = user.username 
        || (user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : null)
        || user.emailAddresses[0]?.emailAddress.split('@')[0];

      socket.data.user = {
        userId: user.id,
        name: displayName,
        avatar: user.imageUrl
      };

      next();
    } catch (err) {
      socket.data.user = null; // Treat invalid token as guest
      next();
    }
  });

io.on('connection', (socket: Socket) => {
    console.log("Socket connected to backend : ", socket.id)
    io.emit('global_listener_count', { count: io.engine.clientsCount })
    onDisconnect(io, socket)
    joinStation(io, socket)
    leaveStation(io, socket)
    sendMessage(io, socket)
})

export { app, io, server }