import express from 'express';
import { analyzeTask, chatWithAi } from '../controllers/aiController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/analyze-task', protect, analyzeTask);
router.post('/chat', protect, chatWithAi);

export default router;
