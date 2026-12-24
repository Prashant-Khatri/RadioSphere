import express from 'express'
import { app, server } from "./config/socket.js"
import cors from 'cors'
import { dbConnect } from './config/db.js'
import stationRoutes from './routes/stations.routes.js'
import messagesRoutes from './routes/messages.routes.js'
import favoritesRoutes from './routes/favorites.routes.js'
import historyRoutes from './routes/history.routes.js'
import aicontextRoutes from './routes/aicontext.routes.js'

import { clerkMiddleware } from '@clerk/express'

const FRONTEND_URL=process.env.FRONTEND_URL!
const PORT=process.env.PORT!

app.use(express.json())
app.use(clerkMiddleware({
    clockSkewInMs: 10_000
}))
app.use(cors({
    origin : [FRONTEND_URL],
    methods : ['GET','POST','DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}))


app.use('/api/v1/stations',stationRoutes)
app.use('/api/v1/messages',messagesRoutes)
app.use('/api/v1/favorites',favoritesRoutes)
app.use('/api/v1/history',historyRoutes)
app.use('/api/v1/aicontext',aicontextRoutes)
app.get('/health', (req, res) => {
  res.status(200).send('OK')
})
server.listen(PORT,()=>{
    console.log(`Server listening at PORT : ${PORT}`)
    dbConnect()
})