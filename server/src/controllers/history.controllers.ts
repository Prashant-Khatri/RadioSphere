import { Request, Response } from "express";
import { redis } from "../config/redis";

const MAX_HISTORY_ITEMS = 15

const userId='123'

export const addToHistory = async (req: Request, res: Response) => {
    try {
        // const { userId, station } = req.body
        const {station } = req.body
        if (!userId || !station || !station._id) {
            return res.status(401).json({
                success: false,
                message: "UserId or Station is missing"
            })
        }
        const historyKey = `user:history:${userId}`
        const stationStr = JSON.stringify(station)
        const pipeline = redis.pipeline()
        pipeline.lrem(historyKey, 0, stationStr)
        pipeline.lpush(historyKey, stationStr)
        pipeline.ltrim(historyKey, 0, MAX_HISTORY_ITEMS - 1)
        await pipeline.exec()
        return res.status(200).json({
            success: true,
            message: 'Added to history'
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in adding to history : ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const getUserHistory = async (req: Request, res: Response) => {
    try {
        // const { userId } = req.params
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "UserId is missing"
            })
        }
        const historyKey=`user:history:${userId}`
        const historyRaw=await redis.lrange(historyKey,0,-1)
        const history=historyRaw.map((h)=>JSON.parse(h))
        return res.status(200).json({
            success : true,
            history
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in adding to history : ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const clearHistory=async(req : Request,res : Response)=>{
    try {
        // const { userId } = req.params
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "UserId is missing"
            })
        }
        const historyKey=`user:history:${userId}`
        await redis.del(historyKey)
        return res.status(200).json({
            success : true,
            history
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in adding to history : ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}