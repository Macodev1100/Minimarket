import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllProviders = async (req, res) => {
  try {
    const providers = await prisma.provider.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json(providers);
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ error: 'Error al obtener proveedores' });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const { id } = req.params;

    const provider = await prisma.provider.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!provider) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }

    res.json(provider);
  } catch (error) {
    console.error('Error al obtener proveedor:', error);
    res.status(500).json({ error: 'Error al obtener proveedor' });
  }
};

export const createProvider = async (req, res) => {
  try {
    const { name, contact, phone, email, address, taxId } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'El nombre es requerido' });
    }

    const provider = await prisma.provider.create({
      data: {
        name,
        contact,
        phone,
        email,
        address,
        taxId,
      },
    });

    res.status(201).json({
      message: 'Proveedor creado exitosamente',
      provider,
    });
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    res.status(500).json({ error: 'Error al crear proveedor' });
  }
};

export const updateProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const provider = await prisma.provider.update({
      where: { id },
      data: updateData,
    });

    res.json({
      message: 'Proveedor actualizado exitosamente',
      provider,
    });
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    res.status(500).json({ error: 'Error al actualizar proveedor' });
  }
};

export const deleteProvider = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.provider.delete({
      where: { id },
    });

    res.json({ message: 'Proveedor eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    res.status(500).json({ error: 'Error al eliminar proveedor' });
  }
};
