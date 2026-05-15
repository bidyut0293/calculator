import prisma from '../config/prisma.js';
import { evaluate } from 'mathjs';

export const createCalculation = async (req, res) => {
  try {
    const { expression } = req.body;

    const result = evaluate(expression).toString();

    const calculation = await prisma.calculation.create({
      data: {
        expression,
        result,
        operationType: 'basic'
      }
    });

    return res.status(201).json(calculation);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

export const getCalculations = async (req, res) => {
  try {
    const calculations = await prisma.calculation.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(calculations);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

export const deleteCalculation = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.calculation.delete({
      where: {
        id
      }
    });

    return res.json({
      message: 'Calculation deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};