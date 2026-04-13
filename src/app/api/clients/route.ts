import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { company: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}

    const [clients, total] = await Promise.all([
      prisma.client.findMany({
        where,
        include: { user: { select: { name: true } }, _count: { select: { sales: true, interactions: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.client.count({ where }),
    ])

    return NextResponse.json({ clients, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    console.error('[CLIENTS_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { name, email, phone, company, address, notes } = body

    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 })

    const client = await prisma.client.create({
      data: { name, email, phone, company, address, notes, createdBy: session.user.id },
    })

    return NextResponse.json(client, { status: 201 })
  } catch (error) {
    console.error('[CLIENTS_POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
