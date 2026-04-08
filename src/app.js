import express from 'express';
import dotenv from 'dotenv'
import cors from 'cors';
import cookieParser from 'cookie-parser';


export const app= express();
dotenv.config({
  path: "./.env"
});
app.use(cors({
<<<<<<< HEAD
    origin:process.env.CORS_ORIGIN,
=======
    origin:process.env.CORS_ORIGIN ,
>>>>>>> 6bad2cd (fix)
    credentials:true
}))


app.use(express.json({limit:'16kb'}));   //form bhara to data liya

//url se data lena ho to
app.use(express.urlencoded({extended:true,limit:'16kb'}));
app.use(cookieParser())
import authRoutes from "./routes/authRoutes.js"
import cartRoutes from "./routes/cartRoutes.js"
import orderRoutes from "./routes/orderRoutes.js"
import paymentRoutes from "./routes/paymentRoutes.js"
import userRoutes from "./routes/userRoutes.js"
import productRoutes from "./routes/productRoutes.js"
import aiRoutes from "./routes/aiRoutes.js"
app.use("/api/auth",authRoutes);
app.use("/api/user",userRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/order",orderRoutes);
app.use("/api/payment",paymentRoutes);
app.use("/api/ai",aiRoutes)
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve local uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
