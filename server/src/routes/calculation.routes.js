import express from 'express';

import {
  createCalculation,
  getCalculations,
  deleteCalculation
} from '../controllers/calculation.controller.js';

const router = express.Router();

router.post('/', createCalculation);
router.get('/', getCalculations);
router.delete('/:id', deleteCalculation);

export default router;