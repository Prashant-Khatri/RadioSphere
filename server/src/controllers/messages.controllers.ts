import { Request, Response } from "express"
import { Message } from "../models/Message.models";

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
            username: msg.userName,
            avatar: msg.avatarUrl,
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