import { Request, Response } from "express"
import { IStation, Station } from "../models/station.models"
import { getCountryCode } from "../helper/countryNameToCode"
import { Server, Socket } from "socket.io"
import { redis } from "../config/redis"
import { getAuth } from "@clerk/express"

// const userId='124'

export const getNearbyStations = async (req: Request, res: Response) => {
    try {
        const {userId}=getAuth(req)
        console.log("user id is : ",userId)
        const { lat, lng, maxDistance = 500000 } = req.query //query se userid hata diyo
        if (!lat || !lng) {
            return res.status(401).json({
                success: false,
                message: "Coordinates of the location must required"
            })
        }
        const latitude = parseFloat(lat as string)
        const longitude = parseFloat(lng as string)
        const radiusInMeters = parseInt(maxDistance as string, 10)
        if (isNaN(latitude) || isNaN(longitude)) {
            return res.status(402).json({
                success: false,
                message: "Invalid coordinates"
            })
        }
        const stations: IStation[] = await Station.find({
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [longitude, latitude]
                    },
                    $maxDistance: radiusInMeters
                }
            }
        }).limit(50);
        if (!stations || stations.length === 0) {
            return res.status(401).json({
                success: false,
                message: "No station found nearby"
            })
        }
        let formattedStations;
        if (userId && typeof userId === "string") {
            const favStationIdKey = `user:favs:${userId}`;
            const favoriteChecks = await Promise.all(
                stations.map((station) =>
                    redis.sismember(favStationIdKey, station._id.toString())
                )
            );
            formattedStations = stations.map((station, index) => ({
                ...station.toObject(),
                isFavorite: favoriteChecks[index] === 1
            }));
        } else {
            formattedStations = stations.map((station) => ({
                ...station.toObject(),
                isFavorite: false
            }));
        }

        return res.status(200).json({
            success: true,
            count: formattedStations.length,
            data: formattedStations
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in fetching nearby stations : ", error.message)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const getStationsByCountryName = async (req: Request, res: Response) => {
    try {
        const rawCountryName = req.params.countryName as string
        const {userId}=getAuth(req)
        const { page = 1, limit = 20 } = req.query //query se userid hata diyo
        if (!rawCountryName) {
            return res.status(401).json({
                success: false,
                message: "Country name is required"
            })
        }
        const inputName = decodeURIComponent(rawCountryName)
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ');
        const countryCode = getCountryCode(inputName)
        if (!countryCode) {
            return res.status(402).json({
                success: false,
                message: "Invalid country name"
            })
        }
        const pageNum = parseInt(page as string, 10)
        const limitNum = parseInt(limit as string, 10)
        const skip = (pageNum - 1) * limitNum;
        const query = { countrycode: countryCode }

        const [stations, total] = await Promise.all([
            Station.find(query)
                .sort({ votes: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Station.countDocuments(query)
        ])
        let formattedStations;
        if (userId && typeof userId === "string") {
            const favStationIdKey = `user:favs:${userId}`;
            const favoriteChecks = await Promise.all(
                stations.map((station) =>
                    redis.sismember(favStationIdKey, station._id.toString())
                )
            );
            formattedStations = stations.map((station, index) => ({
                ...station,
                isFavorite: favoriteChecks[index] === 1
            }));
        } else {
            formattedStations = stations.map((station) => ({
                ...station,
                isFavorite: false
            }));
        }
        res.status(200).json({
            success: true,
            country: inputName,
            resolvedCode: countryCode,
            data: formattedStations,
            pagination: {
                totalStations: total,
                currentPage: pageNum,
                totalPages: Math.ceil(total / limitNum),
                limit: limitNum
            }
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in fetching stations by country name : ", error.message)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

function broadcastRoomCount(io: Server, stationId: string) {
    const room = io.sockets.adapter.rooms.get(stationId);
    const count = room ? room.size : 0;
    io.to(stationId).emit('listener_count_update', { count });
}

export const joinStation = (io: Server, socket: Socket) => {
    socket.on('join_station', (data: { stationId: string }) => {
        const { stationId } = data
        const prevStationId = socket.data.currentStationId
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

export const onDisconnect = (io: Server, socket: Socket) => {
    socket.on('disconnect', () => {
        const currentStationId = socket.data.currentStationId;
        if (currentStationId) {
            broadcastRoomCount(io, currentStationId)
        }
        io.emit('global_listener_count', { count: io.engine.clientsCount })
        console.log(`Client disconnected: ${socket.id}`);
    })
}