import express from 'express'
import { createServer } from 'node:http'
import { Server, Socket } from 'socket.io'
import { joinStation, leaveStation, onDisconnect } from '../controllers/station.controllers'
import { sendMessage } from '../controllers/messages.controllers'

const FRONTEND_URL = 'http://localhost:3000'

const app = express()
const server = createServer(app)
const io = new Server(server, {
    cors: {
        origin: [FRONTEND_URL],
        methods: ['GET', 'POST'],
        allowedHeaders: ["Authorization", "Content-Type"],
        credentials: true,
    }
})

io.on('connection', (socket: Socket) => {
    console.log("Socket connected to backend : ", socket.id)
    io.emit('global_listener_count', { count: io.engine.clientsCount })
    onDisconnect(io, socket)
    joinStation(io, socket)
    leaveStation(io, socket)
    sendMessage(io, socket)
})

export { app, io, server }