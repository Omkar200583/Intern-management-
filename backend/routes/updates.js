import express from "express";
import {
  getUpdates,
  getUpdatesByIntern,
  createUpdate,
  updateUpdate,
  deleteUpdate,
} from "../controllers/updateController.js";

const router = express.Router();

router.get("/", getUpdates);
router.get("/intern/:internId", getUpdatesByIntern);
router.post("/", createUpdate);
router.put("/:id", updateUpdate);
router.delete("/:id", deleteUpdate);

export default router;