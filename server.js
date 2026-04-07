import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import connectDB from "./src/config/db.js"
import {app} from "./src/app.js"





dotenv.config({
  path: "./.env"
});

const PORT=process.env.PORT || 8000;
connectDB()
.then(()=>{
    app.listen(PORT,()=>{
        console.log(`server is running on port ${PORT}`);
    });
})
.catch((error) => {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
  });
