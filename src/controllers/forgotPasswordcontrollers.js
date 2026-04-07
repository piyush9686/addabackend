import {User} from "../models/User.js";
import sendEmail from "../services/emailService.js";

export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) return res.status(404).json({ message: "User not found" });

  const resetToken = user.getResetToken();
  await user.save();

  const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

  const message = `
    Click to reset password:
    ${resetUrl}
  `;

  await sendEmail(user.email, "Password Reset", message);

  res.json({ message: "Email sent" });
};