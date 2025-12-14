import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllProducts = async (req, res) => {
  try {
    const { search, category, lowStock } = req.query;

    const where = {
      isActive: true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.categoryId = category;
    }

    if (lowStock === 'true') {
      where.stock = { lte: prisma.product.fields.minStock };
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        provider: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json(products);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        provider: true,
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      code,
      name,
      description,
      purchasePrice,
      salePrice,
      stock,
      minStock,
      unit,
      categoryId,
      providerId,
    } = req.body;

    // Validar datos requeridos
    if (!code || !name || !purchasePrice || !salePrice || !categoryId) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    // Verificar si el código ya existe
    const existingProduct = await prisma.product.findUnique({
      where: { code },
    });

    if (existingProduct) {
      return res.status(400).json({ error: 'El código de producto ya existe' });
    }

    const product = await prisma.product.create({
      data: {
        code,
        name,
        description,
        purchasePrice,
        salePrice,
        stock: stock || 0,
        minStock: minStock || 5,
        unit: unit || 'unidad',
        categoryId,
        providerId,
      },
      include: {
        category: true,
        provider: true,
      },
    });

    res.status(201).json({
      message: 'Producto creado exitosamente',
      product,
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Verificar si el producto existe
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        provider: true,
      },
    });

    res.json({
      message: 'Producto actualizado exitosamente',
      product,
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete - solo marcar como inactivo
    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    res.json({
      message: 'Producto eliminado exitosamente',
      product,
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
};

export const getLowStockProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: {
          lte: prisma.product.fields.minStock,
        },
      },
      include: {
        category: true,
        provider: true,
      },
      orderBy: { stock: 'asc' },
    });

    res.json(products);
  } catch (error) {
    console.error('Error al obtener productos con stock bajo:', error);
    res.status(500).json({ error: 'Error al obtener productos con stock bajo' });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, type, reason } = req.body;

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const previousStock = product.stock;
    const newStock = type === 'add' ? previousStock + quantity : previousStock - quantity;

    // Actualizar stock
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: { stock: newStock },
    });

    // Registrar movimiento
    await prisma.stockMovement.create({
      data: {
        productId: id,
        type: type === 'add' ? 'PURCHASE' : 'ADJUSTMENT',
        quantity: type === 'add' ? quantity : -quantity,
        previousStock,
        newStock,
        reason,
        userId: req.user.id,
      },
    });

    res.json({
      message: 'Stock actualizado exitosamente',
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Error al actualizar stock:', error);
    res.status(500).json({ error: 'Error al actualizar stock' });
  }
};
