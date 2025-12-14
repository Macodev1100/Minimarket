import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createSale = async (req, res) => {
  try {
    const { items, paymentMethod, cashReceived, customerName, notes } = req.body;

    // Validar entrada
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Debe incluir al menos un producto' });
    }

    if (!paymentMethod) {
      return res.status(400).json({ error: 'Método de pago requerido' });
    }

    // Calcular totales
    let subtotal = 0;
    const itemsWithDetails = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return res.status(404).json({ error: `Producto ${item.productId} no encontrado` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`,
        });
      }

      const itemSubtotal = product.salePrice * item.quantity;
      subtotal += itemSubtotal;

      itemsWithDetails.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.salePrice,
        subtotal: itemSubtotal,
        discount: item.discount || 0,
        product,
      });
    }

    const tax = 0; // Implementar cálculo de impuestos si es necesario
    const total = subtotal + tax;

    // Calcular cambio si es efectivo
    let changeGiven = 0;
    if (paymentMethod === 'CASH' && cashReceived) {
      changeGiven = cashReceived - total;
      if (changeGiven < 0) {
        return res.status(400).json({ error: 'Efectivo recibido insuficiente' });
      }
    }

    // Generar número de venta
    const saleNumber = `V${Date.now()}`;

    // Crear venta con transacción
    const sale = await prisma.$transaction(async (tx) => {
      // Crear la venta
      const newSale = await tx.sale.create({
        data: {
          saleNumber,
          subtotal,
          tax,
          total,
          paymentMethod,
          cashReceived: paymentMethod === 'CASH' ? cashReceived : null,
          changeGiven: paymentMethod === 'CASH' ? changeGiven : null,
          userId: req.user.id,
          customerName,
          notes,
          items: {
            create: itemsWithDetails.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              discount: item.discount,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
            },
          },
        },
      });

      // Actualizar stock de productos y crear movimientos
      for (const item of itemsWithDetails) {
        const product = item.product;
        const newStock = product.stock - item.quantity;

        await tx.product.update({
          where: { id: product.id },
          data: { stock: newStock },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            type: 'SALE',
            quantity: -item.quantity,
            previousStock: product.stock,
            newStock,
            reference: newSale.id,
            reason: `Venta ${saleNumber}`,
            userId: req.user.id,
          },
        });
      }

      return newSale;
    });

    res.status(201).json({
      message: 'Venta registrada exitosamente',
      sale,
    });
  } catch (error) {
    console.error('Error al crear venta:', error);
    res.status(500).json({ error: 'Error al registrar venta' });
  }
};

export const getAllSales = async (req, res) => {
  try {
    const { startDate, endDate, status, limit = 50 } = req.query;

    const where = {};

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (status) {
      where.status = status;
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
    });

    res.json(sales);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
};

export const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
          },
        },
      },
    });

    if (!sale) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    res.json(sale);
  } catch (error) {
    console.error('Error al obtener venta:', error);
    res.status(500).json({ error: 'Error al obtener venta' });
  }
};

export const cancelSale = async (req, res) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!sale) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    if (sale.status === 'CANCELLED') {
      return res.status(400).json({ error: 'La venta ya está cancelada' });
    }

    // Revertir stock en transacción
    await prisma.$transaction(async (tx) => {
      // Actualizar estado de venta
      await tx.sale.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });

      // Revertir stock de cada producto
      for (const item of sale.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        const newStock = product.stock + item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'RETURN',
            quantity: item.quantity,
            previousStock: product.stock,
            newStock,
            reference: sale.id,
            reason: `Anulación de venta ${sale.saleNumber}`,
            userId: req.user.id,
          },
        });
      }
    });

    res.json({ message: 'Venta cancelada exitosamente' });
  } catch (error) {
    console.error('Error al cancelar venta:', error);
    res.status(500).json({ error: 'Error al cancelar venta' });
  }
};

export const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    
    const startDate = date ? new Date(date) : new Date();
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);

    const sales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: 'COMPLETED',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            fullName: true,
          },
        },
      },
    });

    // Calcular resumen
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
    
    const paymentMethods = sales.reduce((acc, sale) => {
      acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + 1;
      return acc;
    }, {});

    res.json({
      date: startDate,
      totalSales,
      totalRevenue,
      paymentMethods,
      sales,
    });
  } catch (error) {
    console.error('Error al obtener reporte diario:', error);
    res.status(500).json({ error: 'Error al obtener reporte diario' });
  }
};
