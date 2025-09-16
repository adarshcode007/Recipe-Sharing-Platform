import express from "express";
import {
  getAllUsers,
  refreshToken,
  userLogin,
  userLogout,
  userRegister,
} from "../controllers/auth.controller.js";
import {
  userAuthMiddleware,
  verifyRole,
} from "../middlewares/userAuth.middleware.js";

const router = express.Router();

router.post("/user/register", userRegister);
router.post("/user/login", userLogin);

router.post("/user/refresh", refreshToken);

router.get("/user/admin", userAuthMiddleware, verifyRole, getAllUsers);

router.get("/user/logout", userLogout);

export default router;
