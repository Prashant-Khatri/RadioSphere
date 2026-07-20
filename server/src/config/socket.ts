import express from 'express'
import { createServer } from 'node:http'
import { Server, Socket } from 'socket.io'

const FRONTEND_URL=process.env.FRONTEND_URL!

const app=express()
const server=createServer(app)
const io=new Server(server,{
    cors : {
        origin : [FRONTEND_URL],
        methods : ['GET','POST']
    }
})

io.on('connection',(socket : Socket)=>{
    console.log("Socket connected to backend : ",socket.id)
})

export {app,io,server}