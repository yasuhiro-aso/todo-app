import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { broadcastSSEEvent } from '../sse/route';

const todoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

// GET /api/todos - ユーザーのTODO一覧を取得
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.name) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { username: session.user.name },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const todos = await prisma.todo.findMany({
      where: { userId: user.id },
      include: { categories: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(todos);
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/todos - 新しいTODOを作成
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.name) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { username: session.user.name },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = todoSchema.parse(body);

    // カテゴリの処理
    const categoryPromises = (validatedData.categories || []).map(async (categoryName) => {
      let category = await prisma.category.findFirst({
        where: { name: categoryName, userId: user.id },
      });
      if (!category) {
        category = await prisma.category.create({
          data: { name: categoryName, userId: user.id },
        });
      }
      return category;
    });

    const categories = await Promise.all(categoryPromises);

    const todo = await prisma.todo.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        priority: validatedData.priority,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        userId: user.id,
        categories: {
          connect: categories.map((c) => ({ id: c.id })),
        },
      },
      include: { categories: true },
    });

    // Broadcast SSE event
    broadcastSSEEvent('todo-created', todo);

    return NextResponse.json(todo, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 });
    }
    console.error('Error creating todo:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
