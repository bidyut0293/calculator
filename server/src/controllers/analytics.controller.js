import prisma from '../config/prisma.js';

export const getAnalytics = async (req, res) => {
  try {
    const total = await prisma.calculation.count();

    const favorites = await prisma.calculation.count({
      where: {
        isFavorite: true
      }
    });

    return res.json({
      totalCalculations: total,
      favorites
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};