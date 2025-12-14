import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardKPIs = async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    // Total de ventas del período
    const sales = await prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
      include: {
        items: true,
      },
    });

    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
    const totalSales = sales.length;
    const totalItems = sales.reduce(
      (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );

    // Ventas de hoy
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todaySales = await prisma.sale.findMany({
      where: {
        createdAt: { gte: todayStart },
        status: 'COMPLETED',
      },
    });

    const todayRevenue = todaySales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);

    // Productos con stock bajo
    const lowStockProducts = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: {
          lte: prisma.product.fields.minStock,
        },
      },
    });

    // Total de productos activos
    const totalProducts = await prisma.product.count({
      where: { isActive: true },
    });

    res.json({
      period: {
        days: parseInt(days),
        startDate,
        endDate: new Date(),
      },
      totalRevenue,
      totalSales,
      totalItems,
      todayRevenue,
      todaySales: todaySales.length,
      lowStockCount: lowStockProducts.length,
      totalProducts,
    });
  } catch (error) {
    console.error('Error al obtener KPIs:', error);
    res.status(500).json({ error: 'Error al obtener KPIs del dashboard' });
  }
};

export const getTopProducts = async (req, res) => {
  try {
    const { days = 7, limit = 10 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const topProducts = await prisma.saleItem.groupBy({
      by: ['productId'],
      where: {
        createdAt: { gte: startDate },
      },
      _sum: {
        quantity: true,
        subtotal: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: parseInt(limit),
    });

    // Obtener detalles de los productos
    const productsWithDetails = await Promise.all(
      topProducts.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          include: {
            category: true,
          },
        });

        return {
          product,
          quantitySold: item._sum.quantity,
          revenue: item._sum.subtotal,
        };
      })
    );

    res.json(productsWithDetails);
  } catch (error) {
    console.error('Error al obtener productos más vendidos:', error);
    res.status(500).json({ error: 'Error al obtener productos más vendidos' });
  }
};

export const getSalesChart = async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    const sales = await prisma.sale.findMany({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Agrupar ventas por día
    const salesByDay = {};

    sales.forEach((sale) => {
      const date = sale.createdAt.toISOString().split('T')[0];
      if (!salesByDay[date]) {
        salesByDay[date] = {
          date,
          sales: 0,
          revenue: 0,
        };
      }
      salesByDay[date].sales += 1;
      salesByDay[date].revenue += parseFloat(sale.total);
    });

    const chartData = Object.values(salesByDay);

    res.json(chartData);
  } catch (error) {
    console.error('Error al obtener datos del gráfico:', error);
    res.status(500).json({ error: 'Error al obtener datos del gráfico' });
  }
};

export const getCategoryStats = async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Obtener todas las categorías
    const categories = await prisma.category.findMany();

    const categoryStats = await Promise.all(
      categories.map(async (category) => {
        const products = await prisma.product.findMany({
          where: { categoryId: category.id },
        });

        const productIds = products.map((p) => p.id);

        const salesData = await prisma.saleItem.aggregate({
          where: {
            productId: { in: productIds },
            createdAt: { gte: startDate },
          },
          _sum: {
            quantity: true,
            subtotal: true,
          },
        });

        return {
          category: category.name,
          quantitySold: salesData._sum.quantity || 0,
          revenue: salesData._sum.subtotal || 0,
        };
      })
    );

    res.json(categoryStats.filter((stat) => stat.quantitySold > 0));
  } catch (error) {
    console.error('Error al obtener estadísticas por categoría:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas por categoría' });
  }
};
