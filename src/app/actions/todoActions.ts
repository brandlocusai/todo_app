'use server';

import { revalidatePath } from 'next/cache';
import db from '@/lib/db';
import { Priority } from '@prisma/client';

export type TodoFilter = {
  search?: string;
  status?: 'all' | 'active' | 'completed';
  sortBy?: 'dueDate' | 'priority' | 'createdAt';
};

export async function getTodos(filters: TodoFilter = {}) {
  const { search, status, sortBy = 'createdAt' } = filters;

  const whereClause: any = {};

  if (search) {
    whereClause.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status === 'active') {
    whereClause.completed = false;
  } else if (status === 'completed') {
    whereClause.completed = true;
  }

  // Determine sorting order
  let orderBy: any = {};
  if (sortBy === 'dueDate') {
    orderBy = { dueDate: 'asc' }; // Closest due date first
  } else if (sortBy === 'priority') {
    // Note: Prisma enum sorting is alphabetical (HIGH, LOW, MEDIUM).
    // To sort properly (HIGH > MEDIUM > LOW), we can handle this on client or do a custom sort.
    // However, sorting by createdAt is standard, and we can fetch and sort in memory if needed.
    // Let's sort in memory for priority to be precise, or just query and sort.
    // For simplicity, let's fetch from db and order by createdAt, then sort in JS,
    // or let db sort by createdAt/dueDate and handle priority mapping.
    // Let's do database sorting where possible:
    orderBy = { createdAt: 'desc' };
  } else {
    orderBy = { createdAt: 'desc' };
  }

  try {
    const todos = await db.todo.findMany({
      where: whereClause,
      orderBy: orderBy,
    });

    if (sortBy === 'priority') {
      const priorityWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      return todos.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    }

    return todos;
  } catch (error) {
    console.error('Failed to fetch todos:', error);
    return [];
  }
}

export async function createTodo(data: {
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: string | null;
}) {
  const { title, description, priority = Priority.MEDIUM, dueDate } = data;

  if (!title || title.trim() === '') {
    throw new Error('Title is required');
  }

  try {
    const parsedDate = dueDate ? new Date(dueDate) : null;

    await db.todo.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        priority,
        dueDate: parsedDate,
      },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Failed to create todo:', error);
    throw new Error('Failed to create todo');
  }
}

export async function toggleTodo(id: string, completed: boolean) {
  try {
    await db.todo.update({
      where: { id },
      data: { completed },
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Failed to toggle todo:', error);
    throw new Error('Failed to toggle todo');
  }
}

export async function updateTodo(
  id: string,
  data: {
    title: string;
    description?: string | null;
    priority?: Priority;
    dueDate?: string | null;
  }
) {
  const { title, description, priority, dueDate } = data;

  if (!title || title.trim() === '') {
    throw new Error('Title is required');
  }

  try {
    const parsedDate = dueDate ? new Date(dueDate) : null;

    await db.todo.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        priority,
        dueDate: parsedDate,
      },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Failed to update todo:', error);
    throw new Error('Failed to update todo');
  }
}

export async function deleteTodo(id: string) {
  try {
    await db.todo.delete({
      where: { id },
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete todo:', error);
    throw new Error('Failed to delete todo');
  }
}
