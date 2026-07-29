import { getAuth } from "@clerk/express";
import { NextFunction, Request, Response } from "express";

export const auth=(req : Request,res : Response,next : NextFunction)=>{
    const {userId}=getAuth(req)
    if(!userId){
        return res.status(401).json({
            success : false,
            message : 'Unauthorized request'
        })
    }
    req.userId=userId
    next()
}