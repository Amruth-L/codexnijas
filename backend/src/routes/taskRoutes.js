import express from 'express';
import { getTasks, getTaskById, createTask, updateTaskProgress } from '../controllers/taskController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getTasks).post(protect, createTask);
router.route('/:id').get(protect, getTaskById);
router.route('/:id/progress').put(protect, updateTaskProgress);

export default router;
