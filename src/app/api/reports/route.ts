import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'sales'
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const format = searchParams.get('format') || 'json'

    const dateFilter = from && to ? {
      createdAt: { gte: new Date(from), lte: new Date(to + 'T23:59:59.999Z') },
    } : {}

    if (type === 'sales') {
      const sales = await prisma.sale.findMany({
        where: dateFilter,
        include: { client: { select: { name: true, company: true } }, items: { include: { product: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
      })

      if (format === 'csv') {
        const header = 'Date,Client,Company,Status,Total,Items\n'
        const rows = sales.map(s =>
          `${new Date(s.createdAt).toLocaleDateString()},${s.client.name},${s.client.company || ''},${s.status},${Number(s.total).toFixed(2)},${s.items.map(i => i.product.name).join('; ')}`
        ).join('\n')
        return new Response(header + rows, {
          headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename=sales-report.csv` },
        })
      }

      const totalRevenue = sales.reduce((sum, s) => sum + Number(s.total), 0)
      return NextResponse.json({ data: sales, summary: { total: sales.length, revenue: totalRevenue } })
    }

    if (type === 'clients') {
      const clients = await prisma.client.findMany({
        where: dateFilter,
        include: { _count: { select: { sales: true, interactions: true } }, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      })

      if (format === 'csv') {
        const header = 'Name,Email,Phone,Company,Sales,Interactions,Created\n'
        const rows = clients.map(c =>
          `${c.name},${c.email || ''},${c.phone || ''},${c.company || ''},${c._count.sales},${c._count.interactions},${new Date(c.createdAt).toLocaleDateString()}`
        ).join('\n')
        return new Response(header + rows, {
          headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename=clients-report.csv` },
        })
      }

      return NextResponse.json({ data: clients, summary: { total: clients.length } })
    }

    if (type === 'inventory') {
      const products = await prisma.product.findMany({ orderBy: { stock: 'asc' } })

      if (format === 'csv') {
        const header = 'Name,SKU,Category,Price,Stock,Min Stock,Status\n'
        const rows = products.map(p =>
          `${p.name},${p.sku},${p.category || ''},${Number(p.price).toFixed(2)},${p.stock},${p.minStock},${p.stock === 0 ? 'Out of Stock' : p.stock <= p.minStock ? 'Low Stock' : 'In Stock'}`
        ).join('\n')
        return new Response(header + rows, {
          headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename=inventory-report.csv` },
        })
      }

      const lowStock = products.filter(p => p.stock <= p.minStock).length
      const outOfStock = products.filter(p => p.stock === 0).length
      return NextResponse.json({ data: products, summary: { total: products.length, lowStock, outOfStock } })
    }

    return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
  } catch (error) {
    console.error('[REPORTS_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
