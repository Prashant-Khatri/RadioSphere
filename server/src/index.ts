import express from 'express'
import { app, server } from "./config/socket"
import cors from 'cors'
import { dbConnect } from './config/db'
import stationRoutes from './routes/stations.routes'
import messagesRoutes from './routes/messages.routes'
import favoritesRoutes from './routes/favorites.routes'
import historyRoutes from './routes/history.routes'
import { clerkMiddleware } from '@clerk/express'

const FRONTEND_URL='http://localhost:3000'
const PORT=process.env.PORT!

app.use(express.json())
app.use(clerkMiddleware())
app.use(cors({
    origin : [FRONTEND_URL],
    methods : ['GET','POST','DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}))

app.get('/',(req,res)=>{
    res.send("Tera bhai seedhe maut")
})

app.use('/api/v1/stations',stationRoutes)
app.use('/api/v1/messages',messagesRoutes)
app.use('/api/v1/favorites',favoritesRoutes)
app.use('/api/v1/history',historyRoutes)

server.listen(PORT,()=>{
    console.log(`Server listening at PORT : ${PORT}`)
    dbConnect()
})