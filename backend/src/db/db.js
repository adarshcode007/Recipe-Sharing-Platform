import mongoose from "mongoose";

export function connectDB() {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("MONGO DB Connected!");
    })
    .catch((err) => {
      console.log(`MONGO DB Connection Error: ${err}`);
    });
}
