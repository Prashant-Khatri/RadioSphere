import { Request, Response } from "express"
import { Favorite, IFavorite } from "../models/Favorite.models"
import { redis } from "../config/redis"

const userId='123'

export const addToFavorite = async (req: Request, res: Response) => {
    try {
        // const { userId, stationId } = req.body
        const {stationId } = req.body
        if (!userId || !stationId) {
            return res.status(400).json({
                success: false,
                message: 'UserId or StationId is missing'
            })
        }
        const favStationIdKey=`user:favs:${userId}`
        const favFullStationKey=`user:full:favs:${userId}`
        await Favorite.findOneAndUpdate(
            { userId, station: stationId },
            { userId, station: stationId },
            { upsert: true, new: true }
        )
        const pipeline=redis.pipeline()
        pipeline.sadd(favStationIdKey,stationId.toString())
        pipeline.del(favFullStationKey);
        await pipeline.exec()
        return res.status(200).json({
            success : true,
            message : 'Added to favorites'
        })
    } catch (error) {
        if(error instanceof Error){
            console.log("Error in adding to favorites : ",error.message)
            return res.status(500).json({
                success : false,
                message : error.message
            })
        }
    }
}

export const removeFromFavorite=async(req : Request,res : Response)=>{
    try {
        // const { userId, stationId } = req.body
        const {stationId } = req.body
        if (!userId || !stationId) {
            return res.status(400).json({
                success: false,
                message: 'UserId or StationId is missing'
            })
        }
        const favStationIdKey=`user:favs:${userId}`
        const favFullStationKey=`user:full:favs:${userId}`
        await Favorite.findOneAndDelete({ userId, station: stationId }).populate('Station')
        const pipeline=redis.pipeline()
        pipeline.srem(favStationIdKey,stationId.toString())
        pipeline.del(favFullStationKey);
        await pipeline.exec()
        return res.status(200).json({
            success : true,
            message : 'Removed from favorites'
        })
    } catch (error) {
        if(error instanceof Error){
            console.log("Error in removing from favorites : ",error.message)
            return res.status(500).json({
                success : false,
                message : error.message
            })
        }
    }
}

export const getFavorites = async (req: Request, res: Response) => {
    try {
        // const { userId } = req.body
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
        const dbFavorites = await Favorite.find({ userId }).populate("stationId");
        const stations = dbFavorites.map((fav) => ({...fav.stationId,isFavorite : true}));
        if (stations.length > 0) {
            await redis.set(favFullStationKey, JSON.stringify(stations), "EX", 3600);
        }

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