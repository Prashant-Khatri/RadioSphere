import { Request, Response } from "express"
import { IStation, Station } from "../models/station.models"
import { getCountryCode } from "../helper/countryNameToCode"

export const getNearbyStations = async (req: Request, res: Response) => {
    try {
        const { lat, long, maxDistance = 500000 } = req.query
        if (!lat || !long) {
            return res.status(401).json({
                success: false,
                message: "Coordinates of the location must required"
            })
        }
        const latitude = parseFloat(lat as string)
        const longitude = parseFloat(long as string)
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
        return res.status(200).json({
            success: true,
            count: stations.length,
            data: stations
        })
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
        const { countryName, page = 1, limit = 20 } = req.query
        if (!countryName) {
            return res.status(401).json({
                success: false,
                message: "Country name is required"
            })
        }
        const inputName = String(countryName)
        const countryCode = getCountryCode(inputName)
        if (!countryCode) {
            return res.status(402).json({
                success: false,
                message: "Invalid country name"
            })
        }
        const pageNum = parseInt(page as string, 10)
        const limitNum = parseInt(limit as string, 10)
        const skip=(pageNum-1)*limitNum;
        const query = { countrycode: countryCode }

        const [stations, total] = await Promise.all([
            Station.find(query)
                .sort({ votes: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Station.countDocuments(query)
        ])
        res.status(200).json({
            success: true,
            country: inputName,
            resolvedCode: countryCode,
            data: stations,
            pagination: {
                totalStations: total,
                currentPage: pageNum,
                totalPages: Math.ceil(total / limitNum),
                limit: limitNum
            }
        })
    } catch (error) {
        if(error instanceof Error){
            console.log("Error in fetching stations by country name : ",error.message)
            return res.status(500).json({
                success : false,
                message : error.message
            })
        }
    }
}