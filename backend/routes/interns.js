import express from 'express';
import { upload } from '../middleware/upload.js';
import { getInterns, getInternsByTeam, getInternById, createIntern, updateIntern, deleteIntern } from '../controllers/internController.js';

const router = express.Router();

router.get('/', getInterns);
router.get('/team/:teamId', getInternsByTeam);
router.get('/:id', getInternById);
router.post('/', upload.single('photo'), createIntern);
router.put('/:id', upload.single('photo'), updateIntern);
router.delete('/:id', deleteIntern);

export default router;