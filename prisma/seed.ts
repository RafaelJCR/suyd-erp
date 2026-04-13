import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@suyd.com' },
    update: {},
    create: {
      name: 'Rafael Cedano',
      email: 'admin@suyd.com',
      password,
      role: 'ADMIN',
    },
  })

  const employee = await prisma.user.upsert({
    where: { email: 'employee@suyd.com' },
    update: {},
    create: {
      name: 'Maria Lopez',
      email: 'employee@suyd.com',
      password: await bcrypt.hash('employee123', 12),
      role: 'EMPLOYEE',
    },
  })

  const clients = await Promise.all([
    prisma.client.create({ data: { name: 'TechCorp Inc', email: 'info@techcorp.com', phone: '+1 809 555 0101', company: 'TechCorp', address: 'Santo Domingo, RD', createdBy: admin.id } }),
    prisma.client.create({ data: { name: 'Hotel Caribe', email: 'reservas@hotelcaribe.com', phone: '+1 809 555 0202', company: 'Hotel Caribe Resort', address: 'Punta Cana, RD', createdBy: admin.id } }),
    prisma.client.create({ data: { name: 'Juan Perez', email: 'juan@gmail.com', phone: '+1 809 555 0303', company: 'Freelance', createdBy: employee.id } }),
    prisma.client.create({ data: { name: 'Ana Martinez', email: 'ana@startup.io', phone: '+1 809 555 0404', company: 'StartupIO', address: 'Santiago, RD', createdBy: admin.id } }),
    prisma.client.create({ data: { name: 'Global Trade LLC', email: 'contact@globaltrade.com', phone: '+1 305 555 0505', company: 'Global Trade', address: 'Miami, FL', createdBy: admin.id } }),
  ])

  const products = await Promise.all([
    prisma.product.create({ data: { name: 'Website Development', sku: 'WEB-001', description: 'Custom website development', price: 2500.00, stock: 50, minStock: 5, category: 'Development' } }),
    prisma.product.create({ data: { name: 'Mobile App', sku: 'APP-001', description: 'Cross-platform mobile application', price: 5000.00, stock: 30, minStock: 3, category: 'Development' } }),
    prisma.product.create({ data: { name: 'SEO Package', sku: 'SEO-001', description: 'Monthly SEO optimization', price: 800.00, stock: 100, minStock: 10, category: 'Marketing' } }),
    prisma.product.create({ data: { name: 'Cloud Hosting', sku: 'HOST-001', description: 'Annual cloud hosting plan', price: 300.00, stock: 200, minStock: 20, category: 'Infrastructure' } }),
    prisma.product.create({ data: { name: 'AI Chatbot', sku: 'AI-001', description: 'Custom AI chatbot integration', price: 3500.00, stock: 2, minStock: 5, category: 'AI' } }),
    prisma.product.create({ data: { name: 'Maintenance Plan', sku: 'MAINT-001', description: 'Monthly website maintenance', price: 150.00, stock: 0, minStock: 5, category: 'Support' } }),
  ])

  await Promise.all([
    prisma.sale.create({
      data: {
        clientId: clients[0].id, userId: admin.id, status: 'DELIVERED', total: 7500.00, notes: 'Website + Mobile App',
        items: { create: [
          { productId: products[0].id, quantity: 1, unitPrice: 2500.00, subtotal: 2500.00 },
          { productId: products[1].id, quantity: 1, unitPrice: 5000.00, subtotal: 5000.00 },
        ]},
      },
    }),
    prisma.sale.create({
      data: {
        clientId: clients[1].id, userId: admin.id, status: 'CONFIRMED', total: 4100.00, notes: 'SEO + Hosting + AI',
        items: { create: [
          { productId: products[2].id, quantity: 2, unitPrice: 800.00, subtotal: 1600.00 },
          { productId: products[0].id, quantity: 1, unitPrice: 2500.00, subtotal: 2500.00 },
        ]},
      },
    }),
    prisma.sale.create({
      data: {
        clientId: clients[3].id, userId: employee.id, status: 'PENDING', total: 3500.00,
        items: { create: [
          { productId: products[4].id, quantity: 1, unitPrice: 3500.00, subtotal: 3500.00 },
        ]},
      },
    }),
    prisma.sale.create({
      data: {
        clientId: clients[4].id, userId: admin.id, status: 'SHIPPED', total: 5800.00,
        items: { create: [
          { productId: products[0].id, quantity: 1, unitPrice: 2500.00, subtotal: 2500.00 },
          { productId: products[2].id, quantity: 1, unitPrice: 800.00, subtotal: 800.00 },
          { productId: products[0].id, quantity: 1, unitPrice: 2500.00, subtotal: 2500.00 },
        ]},
      },
    }),
  ])

  await Promise.all([
    prisma.interaction.create({ data: { clientId: clients[0].id, userId: admin.id, type: 'MEETING', description: 'Initial project discussion. Client wants a full website redesign.' } }),
    prisma.interaction.create({ data: { clientId: clients[0].id, userId: admin.id, type: 'EMAIL', description: 'Sent project proposal and timeline.' } }),
    prisma.interaction.create({ data: { clientId: clients[1].id, userId: admin.id, type: 'CALL', description: 'Discussed SEO strategy for hotel booking pages.' } }),
    prisma.interaction.create({ data: { clientId: clients[3].id, userId: employee.id, type: 'NOTE', description: 'Client interested in AI chatbot for customer support.' } }),
  ])

  console.log('Seed completed successfully!')
  console.log('Admin login: admin@suyd.com / admin123')
  console.log('Employee login: employee@suyd.com / employee123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
