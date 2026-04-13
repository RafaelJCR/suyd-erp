import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const sale = await prisma.sale.findUnique({
      where: { id: params.id },
      include: {
        client: true,
        user: { select: { name: true } },
        items: { include: { product: true } },
      },
    })

    if (!sale) return NextResponse.json({ error: 'Sale not found' }, { status: 404 })
    return NextResponse.json(sale)
  } catch (error) {
    console.error('[SALE_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { status } = await req.json()

    const sale = await prisma.sale.findUnique({
      where: { id: params.id },
      include: { items: true },
    })

    if (!sale) return NextResponse.json({ error: 'Sale not found' }, { status: 404 })

    if (status === 'CANCELLED' && sale.status !== 'CANCELLED') {
      await prisma.$transaction(async (tx) => {
        for (const item of sale.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
        }
        await tx.sale.update({ where: { id: params.id }, data: { status } })
      })
    } else {
      await prisma.sale.update({ where: { id: params.id }, data: { status } })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[SALE_PUT]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
