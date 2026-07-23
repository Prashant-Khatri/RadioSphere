import { Request, Response } from "express"
import { Message } from "../models/Message.models";
import { Server, Socket } from "socket.io";

export const getMessages = async (req: Request, res: Response) => {
    try {
        const { stationId } = req.params
        const rawMessages = await Message.find({ stationId })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
        const formattedMessages = rawMessages.reverse().map((msg) => ({
            id: msg._id.toString(),
            stationId: msg.stationId,
            userName: msg.userName,
            avatarUrl: msg.avatarUrl,
            message: msg.message,
            timestamp: msg.createdAt,
            userId : msg.userId
        }));
        return res.status(200).json({
            success : true,
            messages : formattedMessages
        })
    } catch (error) {
        console.log('Error in fetching messages : ',error)
        return res.status(500).json({
            sucess : false,
            message : "Couldn't fetch the messages"
        })
    }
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
        console.log("I am inside socket controller send message listener (backend) : ", data)
        if (!stationId || !message.trim()) {
            return
        }
        try {
            // 1. Save to MongoDB first
            const savedMessage = await Message.create({
                stationId,
                userName,
                avatarUrl,
                message: message.trim(),
                userId,
            });

            // 2. Broadcast with MongoDB's unique string _id
            const broadcastPayload = {
                id: savedMessage._id.toString(), // Guaranteed unique!
                stationId,
                userName,
                avatarUrl,
                message: savedMessage.message,
                userId,
                timestamp: savedMessage.createdAt,
            };

            io.to(stationId).emit('feed_message', broadcastPayload);
        } catch (error) {
            console.error('Error saving message:', error);
        }
    })
}