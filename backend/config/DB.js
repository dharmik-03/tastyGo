import mongoose from "mongoose";

const connectDB = async function () {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  const connect = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  console.log("Db connected:", connect.connection.host);
  return connect;
};

export default connectDB;
