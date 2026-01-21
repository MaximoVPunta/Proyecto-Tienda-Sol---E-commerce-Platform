import mongoose from "mongoose";

const mongoURI = process.env.MONGO_URI;

export const connectDB = () => {
  mongoose
    .connect(mongoURI)
    .then(() => console.log("✔️ Conectado a MongoDB"))
    .catch((err) => console.error("❌ Error conectando a MongoDB:", err));
};
