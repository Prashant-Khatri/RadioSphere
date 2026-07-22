import express from 'express'
import { app, server } from "./config/socket"
import cors from 'cors'
import { dbConnect } from './config/db'
import stationRoutes from './routes/stations.routes'
import messagesRoutes from './routes/messages.routes'

const FRONTEND_URL=process.env.FRONTEND_URL!
const PORT=process.env.PORT!

app.use(express.json())
app.use(cors({
    origin : [FRONTEND_URL],
    methods : ['GET','POST']
}))

app.get('/',(req,res)=>{
    res.send("Tera bhai seedhe maut")
})

app.use('/api/v1/stations',stationRoutes)
app.use('/api/v1/messages',messagesRoutes)

server.listen(PORT,()=>{
    console.log(`Server listening at PORT : ${PORT}`)
    dbConnect()
})