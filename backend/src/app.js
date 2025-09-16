import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/user.route.js";
import recipeRoutes from "./routes/recipe.route.js";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello");
});

app.use("/api/auth", authRoutes);
app.use("/api/recipe", recipeRoutes);

export default app;
