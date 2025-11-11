import express from 'express';
import { createQuery, getAllQueries } from '../controllers/queryController.js';
import { queryFormValidationRules } from '../middlewares/formValidator.js';
// import { authenticateAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public form submission
router.post('/submit', queryFormValidationRules, createQuery);

// Admin route to get all forms
router.get('/all', getAllQueries);

export default router;
