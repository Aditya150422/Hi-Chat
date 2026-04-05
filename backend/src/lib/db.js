import mongoose from "mongoose";

export const connectDB=async()=>{
    try {
        const conn =await mongoose.connect(process.env.MONGODB_URI)
        console.log(`mongo connected: ${conn.connection.host}`)
    } catch (error) {
        console.log("mongo connection error",error);
    }
}