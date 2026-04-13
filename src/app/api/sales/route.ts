import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (status) where.status = status

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          client: { select: { name: true, company: true } },
          user: { select: { name: true } },
          _count: { select: { items: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.sale.count({ where }),
    ])

    return NextResponse.json({ sales, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    console.error('[SALES_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { clientId, items, notes } = await req.json()

    if (!clientId || !items || items.length === 0) {
      return NextResponse.json({ error: 'Client and at least one item required' }, { status: 400 })
    }

    const sale = await prisma.$transaction(async (tx) => {
      let total = 0
      const saleItems = []

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } })
        if (!product) throw new Error(`Product ${item.productId} not found`)
        if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`)

        const subtotal = Number(product.price) * item.quantity
        total += subtotal

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })

        saleItems.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: Number(product.price),
          subtotal,
        })
      }

      return tx.sale.create({
        data: {
          clientId,
          userId: session.user.id,
          total,
          notes,
          items: { create: saleItems },
        },
        include: { client: true, items: { include: { product: true } } },
      })
    })

    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    console.error('[SALES_POST]', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
