import { createContext, useContext, useState } from "react";
import api from "../utils/axios";
import { AuthContext } from "./AuthContext";

export const RecipeContext = createContext();

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState(null);
  const { refresh } = useContext(AuthContext);

  const fetchRecipes = async () => {
    try {
      const res = await api.get("/recipe");
      setRecipes(res.data);
    } catch (err) {
      if (err.response?.status === 401) await refresh(); // refresh token if expired
    }
  };

  const uploadRecipe = async (formData) => {
    const res = await api.post("/recipe", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setRecipes((prev) => [res.data, ...prev]);
  };

  const likeRecipe = async (id) => {
    try {
      const res = await api.post(`/recipe/like/${id}`);
      const updatedRecipe = res.data; // assume backend returns updated recipe

      setRecipes((prev) => prev.map((r) => (r._id === id ? updatedRecipe : r)));
    } catch (err) {
      if (err.response?.status === 401) await refresh();
    }
  };

  const commentRecipe = async (id, text) => {
    const res = await api.post(`/recipe/comment/${id}`, { text });
    setRecipes((prev) =>
      prev.map((r) =>
        r._id === id ? { ...r, comments: res.data.comments } : r
      )
    );
  };

  const deleteComment = async (recipeId, commentId) => {
    await api.delete(`/recipe/${recipeId}/comment/${commentId}`);
    setRecipes((prev) =>
      prev.map((r) =>
        r._id === recipeId
          ? { ...r, comments: r.comments.filter((c) => c._id !== commentId) }
          : r
      )
    );
  };

  return (
    <RecipeContext.Provider
      value={{
        recipes,
        fetchRecipes,
        uploadRecipe,
        likeRecipe,
        commentRecipe,
        deleteComment,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
};
