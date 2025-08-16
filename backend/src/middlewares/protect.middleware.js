import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
      console.log("TOKEN IS ", token);

      // Verify token
      console.log("JWT SECET IS ", process.env.JWT_SECRET)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('DECODED DATA ', decoded);

      // Fetch user and attach to req.user (exclude password)
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      console.log("USER IS ",user);
      req.user = user;
      next();
    } else {
      return res.status(401).json({ message: "Authorization token missing" });
    }
  } catch (error) {
    console.error("Protect middleware error:", error);
    return res.status(401).json({ success:false, message: "Invalid or expired token" });
  }
};
