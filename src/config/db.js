import mongoose from "mongoose";
import {DB_NAME} from '../constant.js'

const connectDB=async ()=>{
    try {
        const conn=await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`);
        console.log(`mongoDB Connected:${conn.connection.host}`);
        
    } catch (error) {
        console.error('Error connedting to MongoDB:',error)
        process.exit(1);
        
    }
};

export default connectDB;
