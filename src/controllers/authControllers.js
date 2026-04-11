//register user 
//loginuser
// refresh Accesstoken
//logoutUser

import { asyncHandler } from "../utils/asyncHandler.js";

import {ApiError} from "../utils/ApiError.js"

import {User} from "../models/User.js"

import {ApiResponse} from "../utils/ApiResponse.js";

import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Cart } from "../models/Cart.js";
import{OAuth2Client} from "google-auth-library"
import dotenv from "dotenv"
dotenv.config()

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// export const googleLogin = async (req, res) => {
//   try {
//     const { token } = req.body;

//     const ticket = await client.verifyIdToken({
//       idToken: token,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const { email, name, picture } = ticket.getPayload();

//     let user = await User.findOne({ email });

//     // ✅ create user if not exist
//     if (!user) {
//       user = await User.create({
//         name,
//         email,
//         password: "google_login", // dummy
//         isVerified: true,
//       });
//     }

//     // ✅ generate JWT
//     const jwtToken = jwt.sign(
//       { id: user._id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     res.json({
//       token: jwtToken,
//       user,
//     });

//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ message: "Google login failed" });
//   }
// };

export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { email, name, picture } = ticket.getPayload();

    let user = await User.findOne({ email });

    // ✅ if new user → REGISTER
    if (!user) {
      user = await User.create({
        name,
        email,
        password: "google_auth",
        isVerified: true,
      });
    }
    // ✅ generate JWT
    const jwtToken = jwt.sign(
      { _id: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token: jwtToken,
      user,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Google auth failed" });
  }
};




const generateAccessAndRefreshTokens= async(userId)=>
{
    try{
         const user=await User.findById(userId)
         const accessToken=user.generateAccessToken()
         const refreshToken= user.generateRefreshToken()  //db mai bi save karte hai kuki bar bar password na karna pade

         user.refreshToken= refreshToken           //db mai save karna hai
            await user.save({ validateBeforeSave:false })  //password hash na ho save karte time;


            return { accessToken, refreshToken }
    }
    catch(error){
       console.log("Token Generation Error:", error);
        throw new ApiError (500,"something went wrong while generating  R&A tokens")
    }
}
  



//1
const registerUser=asyncHandler(async(req,res)=>{

    const {name,email,password}=req.body
    

    if( !name|| !email || !password)
        throw new ApiError(400,"all fields are required")
     


 
    const existedUser=  await User.findOne({ email})          //step 3         
    if(existedUser){
    throw new ApiError (409,"User already exists with this username or email")
    }
   
  
  
    const user= await User.create({
        name,
        email,
        password
    })
    const createdUser= await User.findById(user._id)
    .select("-password -refreshToken ")  

    if(!createdUser){ //check for user creation step 8
        throw new ApiError(500,"something went wrong while registering  the user")
    }

    return res.status(201).json(
        new ApiResponse(201,
            {
                createdUser,
                
            },
                "user registered successfully")
    );


});

//2
const loginUser=asyncHandler(async(req,res)=>{
    //dats from frontend
    //usename and password
    //find user by 
    //password matc
    // access token and refresh token
    //send cookie in response
    

    const {email, password }= req.body;
    console.log(req.body)
    const user= await User.findOne({    //findone used for single entry jo pehele milega husko swnd kar dega
         email })
    if(!user || !(await user.matchPassword(password)))
    {
      throw new ApiError(401,"Invalid email or password")
    } 
    
    const { accessToken, refreshToken }= await generateAccessAndRefreshTokens (user._id);


    
    //frtch user again without sensitive fiels
    const loggedInUser=await User.findById(user._id).      
        select("-password -refreshToken");


    const options={
        httpOnly:true,          //only server can access it
        secure:true,
        
    };

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200,
            {
                user: loggedInUser,
                accessToken,
                refreshToken
                
            },
            "user logged in successfully"
        )
    )
});

const logoutUser=asyncHandler(async(req,res)=>{
    
   await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken: 1
            }
        },

        {
            new:true
        }
   )
//cookie clear
   const options={
        httpOnly:true,          //only server can access it
        secure:true,
        sameSite:"strict"
    };
 

    return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200,{},"user logged out successfully")
    )

})

const refreshAccessToken = asyncHandler(async (req, res) => {

  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthenticated request");
  }

  try {

    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (user.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, "Refresh token expired or used");
    }

    const { accessToken, refreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    const options = {
      httpOnly: true,
      secure: false
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken },
          "Access token refreshed successfully"
        )
      );

  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});



export{registerUser,loginUser,logoutUser,refreshAccessToken}