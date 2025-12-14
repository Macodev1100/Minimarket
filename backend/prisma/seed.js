import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Sembrando base de datos...');

  // Limpiar datos existentes
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios
  const adminPassword = await bcrypt.hash('admin123', 10);
  const cashierPassword = await bcrypt.hash('cajero123', 10);

  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@minimarket.com',
      password: adminPassword,
      fullName: 'Administrador del Sistema',
      role: 'ADMIN',
    },
  });

  const cashier = await prisma.user.create({
    data: {
      username: 'cajero',
      email: 'cajero@minimarket.com',
      password: cashierPassword,
      fullName: 'Cajero Principal',
      role: 'CASHIER',
    },
  });

  console.log('✅ Usuarios creados');

  // Crear categorías
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: 'Abarrotes', description: 'Productos de abarrotes' },
    }),
    prisma.category.create({
      data: { name: 'Bebidas', description: 'Bebidas y refrescos' },
    }),
    prisma.category.create({
      data: { name: 'Lácteos', description: 'Productos lácteos' },
    }),
    prisma.category.create({
      data: { name: 'Limpieza', description: 'Productos de limpieza' },
    }),
    prisma.category.create({
      data: { name: 'Snacks', description: 'Snacks y golosinas' },
    }),
  ]);

  console.log('✅ Categorías creadas');

  // Crear proveedores
  const providers = await Promise.all([
    prisma.provider.create({
      data: {
        name: 'Distribuidora La Mejor',
        contact: 'Juan Pérez',
        phone: '555-1234',
        email: 'ventas@lamejor.com',
        address: 'Calle Principal 123',
        taxId: '20123456789',
      },
    }),
    prisma.provider.create({
      data: {
        name: 'Alimentos Gloria S.A.',
        contact: 'María González',
        phone: '555-5678',
        email: 'contacto@gloria.com',
        address: 'Av. Industrial 456',
        taxId: '20987654321',
      },
    }),
    prisma.provider.create({
      data: {
        name: 'Bebidas del Sur',
        contact: 'Carlos Ruiz',
        phone: '555-9012',
        email: 'ventas@bebidasdelsur.com',
        address: 'Jr. Comercio 789',
        taxId: '20456789123',
      },
    }),
  ]);

  console.log('✅ Proveedores creados');

  // Crear productos
  const products = await Promise.all([
    // Abarrotes
    prisma.product.create({
      data: {
        code: 'ARR001',
        name: 'Arroz Superior 1kg',
        description: 'Arroz superior de primera calidad',
        purchasePrice: 3.50,
        salePrice: 4.50,
        stock: 50,
        minStock: 10,
        unit: 'kg',
        categoryId: categories[0].id,
        providerId: providers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'AZU001',
        name: 'Azúcar Blanca 1kg',
        description: 'Azúcar blanca refinada',
        purchasePrice: 2.80,
        salePrice: 3.50,
        stock: 40,
        minStock: 10,
        unit: 'kg',
        categoryId: categories[0].id,
        providerId: providers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'ACE001',
        name: 'Aceite Vegetal 1L',
        description: 'Aceite vegetal comestible',
        purchasePrice: 7.00,
        salePrice: 8.50,
        stock: 30,
        minStock: 5,
        unit: 'litro',
        categoryId: categories[0].id,
        providerId: providers[0].id,
      },
    }),
    // Bebidas
    prisma.product.create({
      data: {
        code: 'GAS001',
        name: 'Gaseosa Cola 2L',
        description: 'Gaseosa sabor cola',
        purchasePrice: 3.00,
        salePrice: 4.50,
        stock: 60,
        minStock: 15,
        unit: 'unidad',
        categoryId: categories[1].id,
        providerId: providers[2].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'AGU001',
        name: 'Agua Mineral 2.5L',
        description: 'Agua mineral sin gas',
        purchasePrice: 1.50,
        salePrice: 2.50,
        stock: 80,
        minStock: 20,
        unit: 'unidad',
        categoryId: categories[1].id,
        providerId: providers[2].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'JUG001',
        name: 'Jugo de Naranja 1L',
        description: 'Jugo natural de naranja',
        purchasePrice: 4.00,
        salePrice: 5.50,
        stock: 25,
        minStock: 10,
        unit: 'litro',
        categoryId: categories[1].id,
        providerId: providers[2].id,
      },
    }),
    // Lácteos
    prisma.product.create({
      data: {
        code: 'LEC001',
        name: 'Leche Entera 1L',
        description: 'Leche entera pasteurizada',
        purchasePrice: 3.50,
        salePrice: 4.80,
        stock: 45,
        minStock: 15,
        unit: 'litro',
        categoryId: categories[2].id,
        providerId: providers[1].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'YOG001',
        name: 'Yogurt Natural 1L',
        description: 'Yogurt natural sin azúcar',
        purchasePrice: 4.50,
        salePrice: 6.00,
        stock: 30,
        minStock: 10,
        unit: 'litro',
        categoryId: categories[2].id,
        providerId: providers[1].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'QUE001',
        name: 'Queso Fresco 500g',
        description: 'Queso fresco de vaca',
        purchasePrice: 8.00,
        salePrice: 10.50,
        stock: 20,
        minStock: 5,
        unit: 'unidad',
        categoryId: categories[2].id,
        providerId: providers[1].id,
      },
    }),
    // Limpieza
    prisma.product.create({
      data: {
        code: 'DET001',
        name: 'Detergente 1kg',
        description: 'Detergente en polvo',
        purchasePrice: 6.50,
        salePrice: 8.50,
        stock: 35,
        minStock: 10,
        unit: 'kg',
        categoryId: categories[3].id,
        providerId: providers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'JAB001',
        name: 'Jabón Líquido 500ml',
        description: 'Jabón líquido para manos',
        purchasePrice: 4.00,
        salePrice: 5.50,
        stock: 25,
        minStock: 8,
        unit: 'unidad',
        categoryId: categories[3].id,
        providerId: providers[0].id,
      },
    }),
    // Snacks
    prisma.product.create({
      data: {
        code: 'PAP001',
        name: 'Papas Fritas 150g',
        description: 'Papas fritas sabor original',
        purchasePrice: 2.50,
        salePrice: 3.50,
        stock: 70,
        minStock: 20,
        unit: 'unidad',
        categoryId: categories[4].id,
        providerId: providers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'CHO001',
        name: 'Chocolate 90g',
        description: 'Barra de chocolate con leche',
        purchasePrice: 3.00,
        salePrice: 4.00,
        stock: 55,
        minStock: 15,
        unit: 'unidad',
        categoryId: categories[4].id,
        providerId: providers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        code: 'GAL001',
        name: 'Galletas Surtidas 200g',
        description: 'Paquete de galletas variadas',
        purchasePrice: 4.00,
        salePrice: 5.50,
        stock: 40,
        minStock: 12,
        unit: 'unidad',
        categoryId: categories[4].id,
        providerId: providers[0].id,
      },
    }),
  ]);

  console.log('✅ Productos creados');

  // Crear una venta de ejemplo
  const saleNumber = `V${Date.now()}`;
  const sale = await prisma.sale.create({
    data: {
      saleNumber,
      subtotal: 15.50,
      tax: 0,
      discount: 0,
      total: 15.50,
      paymentMethod: 'CASH',
      cashReceived: 20.00,
      changeGiven: 4.50,
      userId: cashier.id,
      customerName: 'Cliente General',
      status: 'COMPLETED',
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 2,
            unitPrice: 4.50,
            subtotal: 9.00,
          },
          {
            productId: products[3].id,
            quantity: 1,
            unitPrice: 4.50,
            subtotal: 4.50,
          },
          {
            productId: products[10].id,
            quantity: 1,
            unitPrice: 3.50,
            subtotal: 3.50,
          },
        ],
      },
    },
  });

  // Actualizar stock de productos vendidos
  await prisma.product.update({
    where: { id: products[0].id },
    data: { stock: { decrement: 2 } },
  });
  await prisma.product.update({
    where: { id: products[3].id },
    data: { stock: { decrement: 1 } },
  });
  await prisma.product.update({
    where: { id: products[10].id },
    data: { stock: { decrement: 1 } },
  });

  // Crear movimientos de stock
  await prisma.stockMovement.createMany({
    data: [
      {
        productId: products[0].id,
        type: 'SALE',
        quantity: -2,
        previousStock: 50,
        newStock: 48,
        reference: sale.id,
        reason: `Venta ${saleNumber}`,
      },
      {
        productId: products[3].id,
        type: 'SALE',
        quantity: -1,
        previousStock: 60,
        newStock: 59,
        reference: sale.id,
        reason: `Venta ${saleNumber}`,
      },
      {
        productId: products[10].id,
        type: 'SALE',
        quantity: -1,
        previousStock: 70,
        newStock: 69,
        reference: sale.id,
        reason: `Venta ${saleNumber}`,
      },
    ],
  });

  console.log('✅ Venta de ejemplo creada');

  console.log('\n🎉 Base de datos sembrada exitosamente!');
  console.log('\n👥 Usuarios creados:');
  console.log('   - Admin: admin / admin123');
  console.log('   - Cajero: cajero / cajero123');
  console.log(`\n📦 ${products.length} productos creados`);
  console.log(`📁 ${categories.length} categorías creadas`);
  console.log(`🏢 ${providers.length} proveedores creados`);
  console.log(`💰 1 venta de ejemplo creada`);
}

main()
  .catch((e) => {
    console.error('❌ Error al sembrar la base de datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
