<<<<<<< HEAD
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

=======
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

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;