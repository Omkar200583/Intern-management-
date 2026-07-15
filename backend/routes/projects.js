import express from 'express';
import { uploadRepo } from '../middleware/upload.js';
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projectController.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', uploadRepo.single('repoFile'), createProject);
router.put('/:id', uploadRepo.single('repoFile'), updateProject);
router.delete('/:id', deleteProject);

export default router;