<<<<<<< HEAD
import express from "express";
import Team from "../models/Team.js";
import Intern from "../models/Intern.js";
import Project from "../models/Project.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const q = req.query.q || "";
    if (q.length < 2) return res.json({ success: true, data: [] });

    const regex = new RegExp(q, "i");

    const [teams, interns, projects] = await Promise.all([
      Team.find({ name: regex }).limit(5),
      Intern.find({ fullName: regex }).limit(5),
      Project.find({ name: regex }).limit(5),
    ]);

    const data = [
      ...teams.map(t => ({ ...t.toObject(), _type: "team" })),
      ...interns.map(i => ({ ...i.toObject(), _type: "intern" })),
      ...projects.map(p => ({ ...p.toObject(), _type: "project" })),
    ];

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

=======
import express from "express";
import Team from "../models/Team.js";
import Intern from "../models/Intern.js";
import Project from "../models/Project.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const q = req.query.q || "";
    if (q.length < 2) return res.json({ success: true, data: [] });

    const regex = new RegExp(q, "i");

    const [teams, interns, projects] = await Promise.all([
      Team.find({ name: regex }).limit(5),
      Intern.find({ fullName: regex }).limit(5),
      Project.find({ name: regex }).limit(5),
    ]);

    const data = [
      ...teams.map(t => ({ ...t.toObject(), _type: "team" })),
      ...interns.map(i => ({ ...i.toObject(), _type: "intern" })),
      ...projects.map(p => ({ ...p.toObject(), _type: "project" })),
    ];

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;