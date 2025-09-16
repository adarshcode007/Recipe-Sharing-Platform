import jwt from "jsonwebtoken";
import UserModel from "../models/user.model.js";

export async function userAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ message: "No token found" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(400).json({
      message: "Unauthorised Access",
    });
  }
  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    const user = await UserModel.findById(decoded.id);

    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({
      message: "Invalid Token",
    });
  }
}

export const verifyRole = (req, res, next) => {
  const userRole = req.user?.role;
  if (userRole !== "admin") {
    return res.status(403).json({ message: "Access Denied" });
  }
  next();
};
