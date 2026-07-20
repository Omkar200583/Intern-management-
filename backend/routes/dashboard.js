<<<<<<< HEAD
import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/", getDashboardStats);

=======
import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/", getDashboardStats);

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;