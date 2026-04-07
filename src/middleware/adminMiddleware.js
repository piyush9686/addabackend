import { ApiError } from "../utils/ApiError.js";

const adminOnly = (req, res, next) => {

  if (req.user && req.user.role === "admin") {
    next();
  } else {
    throw new ApiError(403, "Admin access required");
  }

};
export {adminOnly};