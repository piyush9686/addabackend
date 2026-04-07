// import jwt from "jsonwebtoken"
// adminSchema.methods.generateAccessToken=function(userid){      //sing method generat access token
//    return jwt.sign({
//         _id: userid,
//     },
//     process.env.ACCESS_TOKEN_SECRET,
//     {expiresIn: process.env.ACCESS_TOKEN_EXPIRES}
// )
// }
// adminSchema.methods.generateRefreshToken=function(userid){
//      return jwt.sign({
//         _id: userid,
    
//     },
//     process.env.REFRESH_TOKEN_SECRET,
//     {expiresIn: process.env.REFRESH_TOKEN_EXPIRES}
// )
// }
// export {generateAccessToken,generateRefreshToken}