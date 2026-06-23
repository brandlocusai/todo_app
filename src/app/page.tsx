import React from 'react';
import TodoAppClient from '@/components/TodoAppClient';
import { getTodos } from '@/app/actions/todoActions';

interface PageProps {
  searchParams: Promise<{
    search?: string;
    status?: 'all' | 'active' | 'completed';
    sortBy?: 'dueDate' | 'priority' | 'createdAt';
  }>;
}

export default async function Home({ searchParams }: PageProps) {
  // Await searchParams as required in modern Next.js (15+)
  const params = await searchParams;
  
  // Fetch filtered and sorted todos from the database
  const todos = await getTodos({
    search: params.search,
    status: params.status,
    sortBy: params.sortBy,
  });

  // Serialize Date objects to strings to prevent serialization error 
  // when passing from Server to Client component
  const serializedTodos = todos.map((todo) => ({
    ...todo,
    dueDate: todo.dueDate ? todo.dueDate.toISOString() : null,
    createdAt: todo.createdAt.toISOString(),
    updatedAt: todo.updatedAt.toISOString(),
  }));

  return <TodoAppClient rawTodos={serializedTodos} />;
}
export const dynamic = 'force-dynamic';
