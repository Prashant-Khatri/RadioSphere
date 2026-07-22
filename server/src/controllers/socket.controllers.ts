import { Server, Socket } from "socket.io"
import { Message } from "../models/Message.models";

function broadcastRoomCount(io: Server, stationId: string) {
    const room = io.sockets.adapter.rooms.get(stationId);
    const count = room ? room.size : 0;
    io.to(stationId).emit('listener_count_update', { count });
}

export const joinStation = (io: Server, socket: Socket) => {
    socket.on('join_station', (data: { stationId: string }) => {
        const { stationId } = data
        const prevStationId=socket.data.currentStationId
        if (prevStationId && prevStationId !== stationId) {
            socket.leave(prevStationId)
            broadcastRoomCount(io, prevStationId)
        }
        socket.data.currentStationId = stationId
        socket.join(stationId)
        broadcastRoomCount(io, stationId)
    })
}

export const leaveStation = (io: Server, socket: Socket) => {
    socket.on('leave_station', (data: { stationId: string }) => {
        const { stationId } = data
        if (stationId) {
            socket.leave(stationId)
            if (socket.data.currentStationId === stationId) {
                socket.data.currentStationId = null
            }
            broadcastRoomCount(io, stationId)
        }
    })
}

export const sendMessage = (io: Server, socket: Socket) => {
    socket.on('send_message', async (data: {
        stationId: string,
        userName: string,
        message: string,
        avatarUrl: string;
        userId: string
    }) => {
        const { stationId, userName, message, avatarUrl, userId } = data
        if (!stationId || !message.trim()) {
            return
        }
        const newMessage = {
            id: new Date().getTime().toString(),
            stationId,
            userName,
            avatarUrl,
            message,
            userId,
            timestamp: new Date().toISOString(),
        };
        io.to(stationId).emit('feed_message', newMessage)
        await Message.create({
            stationId,
            userName,
            avatarUrl,
            message,
            userId
        });
    })
}

export const onDisconnect = (io: Server, socket: Socket) => {
    socket.on('disconnect', () => {
        const currentStationId = socket.data.currentStationId;
        if (currentStationId) {
            broadcastRoomCount(io, currentStationId)
        }
        console.log(`Client disconnected: ${socket.id}`);
    })
}