import { Request, Response } from "express"
import { Favorite, IFavorite } from "../models/Favorite.models"
import { redis } from "../config/redis"

const userId = '124'

export const addToFavorite = async (req: Request, res: Response) => {
    try {
        // const { userId }=getAuth(req)
        const { stationId } = req.params
        if (!userId || !stationId) {
            return res.status(400).json({
                success: false,
                message: 'UserId or StationId is missing'
            })
        }
        const favStationIdKey = `user:favs:${userId}`
        const favFullStationKey = `user:full:favs:${userId}`
        await Favorite.findOneAndUpdate(
            { userId, stationId: stationId },
            { userId, stationId: stationId },
            { upsert: true, new: true }
        )
        const pipeline = redis.pipeline()
        pipeline.sadd(favStationIdKey, stationId.toString())
        pipeline.del(favFullStationKey);
        await pipeline.exec()
        return res.status(200).json({
            success: true,
            message: 'Added to favorites'
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in adding to favorites : ", error.message)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const removeFromFavorite = async (req: Request, res: Response) => {
    try {
        // const { userId }=getAuth(req)
        const { stationId } = req.params
        if (!userId || !stationId) {
            return res.status(400).json({
                success: false,
                message: 'UserId or StationId is missing'
            })
        }
        const favStationIdKey = `user:favs:${userId}`
        const favFullStationKey = `user:full:favs:${userId}`
        await Favorite.findOneAndDelete({ userId, stationId: stationId })
        const pipeline = redis.pipeline()
        pipeline.srem(favStationIdKey, stationId.toString())
        pipeline.del(favFullStationKey);
        await pipeline.exec()
        return res.status(200).json({
            success: true,
            message: 'Removed from favorites'
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in removing from favorites : ", error.message)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const getFavorites = async (req: Request, res: Response) => {
    try {
        // const { userId }=getAuth(req)
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "UserId is missing"
            })
        }
        const favFullStationKey = `user:full:favs:${userId}`;
        const cachedFavs = await redis.get(favFullStationKey);
        if (cachedFavs) {
            return res.status(200).json({
                success: true,
                favorites: JSON.parse(cachedFavs)
            })
        }
        const dbFavorites = await Favorite.find({ userId }).populate("stationId").lean();
        console.log("DB fav is : ", dbFavorites)
        const stations = dbFavorites.map((fav) => ({ ...fav.stationId, isFavorite: true }));
        if (stations.length > 0) {
            await redis.set(favFullStationKey, JSON.stringify(stations), "EX", 3600);
        }
        console.log('Stations are : ', stations)

        return res.status(200).json({
            success: true,
            favorites: stations
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in getting favorites :", error.message);
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};