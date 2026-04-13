import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { clientId, type, description } = await req.json()

    if (!clientId || !type || !description) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    const interaction = await prisma.interaction.create({
      data: { clientId, userId: session.user.id, type, description },
      include: { user: { select: { name: true } } },
    })

    return NextResponse.json(interaction, { status: 201 })
  } catch (error) {
    console.error('[INTERACTIONS_POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
