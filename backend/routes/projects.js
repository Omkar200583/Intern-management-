<<<<<<< HEAD
import express from 'express';
import { uploadRepo } from '../middleware/upload.js';
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projectController.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', uploadRepo.single('repoFile'), createProject);
router.put('/:id', uploadRepo.single('repoFile'), updateProject);
router.delete('/:id', deleteProject);

=======
import express from 'express';
import { uploadRepo } from '../middleware/upload.js';
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projectController.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', uploadRepo.single('repoFile'), createProject);
router.put('/:id', uploadRepo.single('repoFile'), updateProject);
router.delete('/:id', deleteProject);

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;