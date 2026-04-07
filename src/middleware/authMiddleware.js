import jwt from "jsonwebtoken"
import {User} from "../models/User.js"
import {ApiError} from "../utils/ApiError.js"
import {asyncHandler} from "../utils/asyncHandler.js"

export const verifyJWT=asyncHandler(async(req,res,next)=>{
    try {
     
    const token=req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
 
    if(!token){ 
         throw new ApiError(401,"unauthorized request, token not found")
     }
 
 
    const decodedToken= jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
     
   const user= await User.findById(decodedToken?._id).select("-password -refreshToken")
 
   if(!user){
     //discuss about frontend in next video
     
     throw new ApiError(401,"invalid access token, user not found")
   }
   
     req.user=user;  //attach user to request object
     next();

        
    } catch (error) {
        throw new ApiError(401,error?.message||"invalid or expired access token")
        
    }

})