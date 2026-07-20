<<<<<<< HEAD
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

=======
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

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;