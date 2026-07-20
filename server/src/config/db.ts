import mongoose from "mongoose";

export async function dbConnect(){
    try {
        const res=await mongoose.connect(process.env.MONGODB_URI!)
        if(res.connection.readyState===1){
            console.log("MONGODB connected successfully")
        }
    } catch (error) {
        if(error instanceof Error){
            console.log("Error in connecting db : ",error.message)
            process.exit(1)
        }
    }
}