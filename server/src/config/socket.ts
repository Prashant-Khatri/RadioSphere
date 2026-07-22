import express from 'express'
import { createServer } from 'node:http'
import { Server, Socket } from 'socket.io'
import { joinStation, leaveStation, onDisconnect, sendMessage } from '../controllers/socket.controllers'

const FRONTEND_URL = process.env.FRONTEND_URL!

const app = express()
const server = createServer(app)
const io = new Server(server, {
    cors: {
        origin: [FRONTEND_URL],
        methods: ['GET', 'POST']
    }
})

io.on('connection', (socket: Socket) => {
    io.emit('global_listener_count', { count: io.engine.clientsCount })
    console.log("Socket connected to backend : ", socket.id)
    onDisconnect(io, socket)
    joinStation(io, socket)
    leaveStation(io, socket)
    sendMessage(io, socket)
})

export { app, io, server }