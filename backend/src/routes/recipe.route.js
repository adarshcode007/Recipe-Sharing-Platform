import express from "express";
import {
  commentOnRecipe,
  deleteComment,
  getRecipes,
  getRecipesById,
  likeRecipe,
  uploadRecipe,
} from "../controllers/recipe.controller.js";
import {
  userAuthMiddleware,
  verifyRole,
} from "../middlewares/userAuth.middleware.js";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
});

const router = express.Router();

router.post("/", userAuthMiddleware, upload.single("image"), uploadRecipe);
router.get("/", userAuthMiddleware, getRecipes);
router.get("/:id", userAuthMiddleware, getRecipesById);

router.post("/like/:recipeId", userAuthMiddleware, likeRecipe);
router.post("/comment/:recipeId", userAuthMiddleware, commentOnRecipe);

router.delete(
  "/:recipeId/comment/:commentId",
  userAuthMiddleware,
  deleteComment
);

export default router;
