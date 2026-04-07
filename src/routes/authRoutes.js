import {Router} from "express"
import {registerUser,loginUser,logoutUser,refreshAccessToken, googleAuth} from "../controllers/authControllers.js"
import { verifyJWT } from "../middleware/authMiddleware.js"
import { resetPassword } from "../controllers/restepasswordControllers.js"
import { forgotPassword } from "../controllers/forgotPasswordcontrollers.js"


import { authLimiter } from "../middleware/rateLimitMiddleware.js"
import { forgotPasswordLimiter } from "../middleware/rateLimitMiddleware.js"

const router=Router()

router.post('/register' ,authLimiter,registerUser)
router.post('/login',authLimiter,loginUser)
router.get('/logout',verifyJWT,logoutUser)
router.post('/accesstoken',verifyJWT,refreshAccessToken)


router.post("/forgot-password",forgotPasswordLimiter,forgotPassword);
router.put("/reset-password/:token",authLimiter, resetPassword);

router.post("/google",authLimiter,googleAuth)



export default router

