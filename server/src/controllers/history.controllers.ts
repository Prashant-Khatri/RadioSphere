import { Request, Response } from "express";
import { redis } from "../config/redis.js";
import { IStation, Station } from "../models/station.models.js";

const MAX_HISTORY_ITEMS = 15

export const addToHistory = async (req: Request, res: Response) => {
    try {
        const userId=req.userId
        const { stationId } = req.params
        if (!userId || !stationId) {
            return res.status(401).json({
                success: false,
                message: "UserId or StationId is missing"
            })
        }
        const station = await Station.findById(stationId).lean() as IStation
        if (!station) {
            return res.status(404).json({
                success: false,
                message: "Station not found"
            })
        }
        const historyKey = `user:history:${userId}`
        const currentHistoryRaw = await redis.lrange(historyKey, 0, -1)
        const currentHistory: IStation[] = currentHistoryRaw.map((h) => JSON.parse(h))
        const filteredHistory = currentHistory.filter(
            (s) => String(s._id) !== String(stationId)
        )
        const updatedHistoryList=[station,...filteredHistory].slice(0, MAX_HISTORY_ITEMS)
        let historyWithIsFavorite;
        if (userId && typeof userId === "string") {
            const favStationIdKey = `user:favs:${userId}`;
            const favoriteChecks = await Promise.all(
                updatedHistoryList.map((station) =>
                    redis.sismember(favStationIdKey, station._id.toString())
                )
            );
            historyWithIsFavorite = updatedHistoryList.map((station, index) => ({
                ...station,
                isFavorite: favoriteChecks[index] === 1
            }));
        } else {
            historyWithIsFavorite = updatedHistoryList.map((station) => ({
                ...station,
                isFavorite: false
            }));
        }
        const updatedStrings = updatedHistoryList.map((item) => JSON.stringify(item))
        const pipeline = redis.pipeline()
        pipeline.del(historyKey)
        pipeline.rpush(historyKey, ...updatedStrings)
        await pipeline.exec()
        return res.status(200).json({
            success: true,
            history: historyWithIsFavorite
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in adding to history: ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const getUserHistory = async (req: Request, res: Response) => {
    try {
         const userId=req.userId
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "UserId is missing"
            })
        }
        const historyKey = `user:history:${userId}`
        const historyRaw = (await redis.lrange(historyKey, 0, -1)) || []
        const history = historyRaw.map((h) => JSON.parse(h))
        let historyWithIsFavorite;
        if (userId && typeof userId === "string") {
            const favStationIdKey = `user:favs:${userId}`;
            const favoriteChecks = await Promise.all(
                history.map((station) =>
                    redis.sismember(favStationIdKey, station._id.toString())
                )
            );
            historyWithIsFavorite = history.map((station, index) => ({
                ...station,
                isFavorite: favoriteChecks[index] === 1
            }));
        } else {
            historyWithIsFavorite = history.map((station) => ({
                ...station,
                isFavorite: false
            }));
        }
        return res.status(200).json({
            success: true,
            history : historyWithIsFavorite
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in getting history : ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const clearHistory = async (req: Request, res: Response) => {
    try {
         const userId=req.userId
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "UserId is missing"
            })
        }
        const historyKey = `user:history:${userId}`
        await redis.del(historyKey)
        return res.status(200).json({
            success: true,
            message: 'History cleared'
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