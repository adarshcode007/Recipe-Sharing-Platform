import mongoose from "mongoose";
import RecipeModel from "../models/recipe.model.js";
import { uploadFile } from "../services/storage.service.js";
import { v4 as uuid } from "uuid";

export async function uploadRecipe(req, res) {
  const { name, description, ingredients, instructions } = req.body;

  if (!name || !description || !ingredients || !instructions) {
    return res.status(400).json({
      message: "Please provide all credentials",
    });
  }

  const author = req.user._id;

  try {
    const fileUpload = await uploadFile(req.file.buffer, uuid());

    const recipe = await RecipeModel.create({
      name,
      description,
      image: fileUpload.url,
      author,
      ingredients,
      instructions,
      likes: [],
      comments: [],
    });

    return res.status(201).json({
      message: "Recipe created",
      recipe,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while uploading the file. Please try again Later",
    });
  }
}

export async function getRecipes(req, res) {
  const recipes = await RecipeModel.find({});

  return res.status(200).json({
    recipes,
  });
}

export async function getRecipesById(req, res) {
  const userId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(404).json({
      message: "User ID is not valid",
    });
  }

  try {
    const recipeByUser = await RecipeModel.find({ author: userId });

    if (recipeByUser.length === 0) {
      return res
        .status(404)
        .json({ message: "No Recipes uploaded by the user" });
    }

    return res.status(200).json({
      recipeByUser,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to fetch recipes. Please try again Later!" });
  }
}

export async function likeRecipe(req, res) {
  const userId = req.user._id;

  const recipeId = req.params.recipeId;

  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    return res.status(404).json({
      message: "No recipe found with that ID.",
    });
  }

  try {
    const recipe = await RecipeModel.findById(recipeId);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found",
      });
    }

    const hasLiked = recipe.likes.includes(userId);

    if (hasLiked) {
      recipe.likes.pull(userId);
    } else {
      recipe.likes.push(userId);
    }

    await recipe.save();

    res.status(200).json(recipe);
  } catch (error) {
    return res.status(500).json({ message: "Server Error" });
  }
}

export async function commentOnRecipe(req, res) {
  const recipeId = req.params.recipeId;
  const userId = req.user._id;
  const { text } = req.body;

  if (!text || text.trim() === "") {
    return res.status(400).json({
      message: "Comment cannot be empty",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    return res.status(404).json({
      message: "No recipe found with that ID.",
    });
  }

  try {
    const recipe = await RecipeModel.findById(recipeId);

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found",
      });
    }

    const newComment = {
      user: userId,
      text,
      createdAt: Date.now(),
    };

    recipe.comments.push(newComment);

    await recipe.save();

    res.status(200).json({
      message: "Comment added",
      recipe,
    });
  } catch (err) {
    res.status(500).json({
      message: "Server Error",
    });
  }
}

export async function deleteComment(req, res) {
  const { recipeId, commentId } = req.params;
  const userId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    return res.status(404).json({
      message: "Recipe not found",
    });
  }
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }

  try {
    const updatedRecipe = await RecipeModel.findOneAndUpdate(
      { _id: recipeId },
      {
        $pull: {
          comments: {
            _id: commentId,
            user: userId,
          },
        },
      },
      { new: true }
    );

    if (!updatedRecipe) {
      return res.status(404).json({ message: "Recipe or comment not found." });
    }

    const deletedComment = updatedRecipe.comments.find(
      (c) => c._id.toString() === commentId
    );

    if (deletedComment) {
      return res.status(403).json({
        message: "You are not authorized to delete this comment.",
      });
    }

    return res.status(200).json({
      message: "Comment deleted successfully.",
      recipe: updatedRecipe,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Server error.",
    });
  }
}
