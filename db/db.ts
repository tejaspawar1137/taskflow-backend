import mongoose from "mongoose"

export const connectDb = async () => {
    try {
      await mongoose.connect(process.env.MONGO_URL as string);
      console.log("Mongodb Connected Successfully.")
    } catch(error) {
        console.log(error)
    }
}

