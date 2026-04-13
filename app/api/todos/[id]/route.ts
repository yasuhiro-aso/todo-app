import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { broadcastSSEEvent } from '../../sse/route';

const todoUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.string().optional(),
  completed: z.boolean().optional(),
  categories: z.array(z.string()).optional(),
});

// PUT /api/todos/[id] - TODOを更新
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const validatedData = todoUpdateSchema.parse(body);

    // TODOが存在するか確認
    const existingTodo = await prisma.todo.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingTodo) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    // カテゴリの処理
    let categories: any[] = [];
    if (validatedData.categories !== undefined) {
      const categoryPromises = validatedData.categories.map(async (categoryName) => {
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
      categories = await Promise.all(categoryPromises);
    }

    const updateData: any = {};
    if (validatedData.title !== undefined) updateData.title = validatedData.title;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.priority !== undefined) updateData.priority = validatedData.priority;
    if (validatedData.dueDate !== undefined) updateData.dueDate = validatedData.dueDate ? new Date(validatedData.dueDate) : null;
    if (validatedData.completed !== undefined) updateData.completed = validatedData.completed;
    if (validatedData.categories !== undefined) {
      updateData.categories = {
        set: [],
        connect: categories.map((c) => ({ id: c.id })),
      };
    }

    const todo = await prisma.todo.update({
      where: { id: params.id },
      data: updateData,
      include: { categories: true },
    });

    // Broadcast SSE event
    broadcastSSEEvent('todo-updated', todo);

    return NextResponse.json(todo);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Error updating todo:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/todos/[id] - TODOを削除
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // TODOが存在するか確認
    const existingTodo = await prisma.todo.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingTodo) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    await prisma.todo.delete({
      where: { id: params.id },
    });

    // Broadcast SSE event
    broadcastSSEEvent('todo-deleted', { id: params.id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
