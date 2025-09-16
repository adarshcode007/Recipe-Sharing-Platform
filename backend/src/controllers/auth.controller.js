import UserModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt, { decode } from "jsonwebtoken";

export async function userRegister(req, res) {
  const { name, email, password } = req.body;

  try {
    const isAlreadyRegistered = await UserModel.findOne({ email });
    if (isAlreadyRegistered) {
      return res.status(400).json({
        message: "User Already Registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log("Error registering user ", err);
    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function userLogin(req, res) {
  const { email, password } = req.body;

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "Invalid username or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid username or password",
      });
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.SECRET_KEY,
      {
        expiresIn: "15m",
      }
    );

    const refreshToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: "15m",
      }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 100, // 7 days
    });

    res.status(200).json({
      accessToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log("Error logging in ", err);
    res.status(500).json({
      message: "Server error",
    });
  }
}

export const refreshToken = async (req, res) => {
  const token = res.cookies?.refreshToken;

  if (!token) {
    return res.status(401).json({
      message: "No refresh token provided",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ message: "No user found" });
    }

    const newAccessToken = jwt.sign(
      {
        id: user.id,
      },
      process.env.SECRET_KEY,
      {
        expiresIn: "15m",
      }
    );

    res.status(200).json({
      accessToken: newAccessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log("Error generating Refresh Token ", err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

export const getAllUsers = async (req, res) => {
  const users = await UserModel.find({}).select("-password");
  return res.status(200).json({ users });
};

export function userLogout(req, res) {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.staus(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.log("Error logging out ", err);
    res.status(500).json({
      message: "Server error",
    });
  }
}
