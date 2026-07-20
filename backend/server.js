<<<<<<< HEAD
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import searchRoutes from "./routes/search.js";
import teamRoutes from "./routes/teams.js";
import internRoutes from "./routes/interns.js";
import projectRoutes from "./routes/projects.js";
import updateRoutes from "./routes/updates.js";
import reportRoutes from "./routes/reports.js";
import attendanceRoutes from "./routes/attendanceRoutes.js"; // ✅ He Correct Backend Import ahe
import { errorHandler } from "./middleware/errorHandler.js";
import dashboardRoutes from "./routes/dashboard.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/interns", internRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/updates", updateRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/attendance", attendanceRoutes); // ✅ He Backend Route ahe
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API Running"
    });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server Running http://localhost:${PORT}`);
    });
=======
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import searchRoutes from "./routes/search.js";
import teamRoutes from "./routes/teams.js";
import internRoutes from "./routes/interns.js";
import projectRoutes from "./routes/projects.js";
import updateRoutes from "./routes/updates.js";
import reportRoutes from "./routes/reports.js";

import { errorHandler } from "./middleware/errorHandler.js";
import dashboardRoutes from "./routes/dashboard.js"; // ✅ add this import

// ...


dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/dashboard", dashboardRoutes); // ✅ add this line with the other app.use()s
app.use("/api/teams", teamRoutes);
app.use("/api/interns", internRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/updates", updateRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/search", searchRoutes);
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API Running"
    });
});




app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server Running http://localhost:${PORT}`);
    });
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
});