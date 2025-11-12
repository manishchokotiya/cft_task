import { AppDataSource } from "../config/db.js";
export const connectDB = async () => {
    try {
        await AppDataSource.initialize();
        console.log("✅ Database connected");
    }
    catch (error) {
        console.error("❌ Database connection error:", error);
        process.exit(1);
    }
};
