'use client';

import React, { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import StatsCard from './StatsCard';
import TodoFilters from './TodoFilters';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import { Priority } from '@prisma/client';

interface SerializedTodo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TodoAppClientProps {
  rawTodos: SerializedTodo[];
}

export default function TodoAppClient({ rawTodos }: TodoAppClientProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [todoToEdit, setTodoToEdit] = useState<any>(null);

  // Convert string dates from Server Component back to Date objects
  const todos = useMemo(() => {
    return rawTodos.map((todo) => ({
      ...todo,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
    }));
  }, [rawTodos]);

  // Compute stats
  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [todos]);

  const handleEditClick = (todo: any) => {
    setTodoToEdit(todo);
    setIsFormOpen(true);
  };

  const handleCreateClick = () => {
    setTodoToEdit(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setTodoToEdit(null);
  };

  return (
    <main className="app-container">
      <div className="header-section">
        <div className="title-area">
          <h1>My Tasks</h1>
          <span className="subtitle">Manage your daily priorities</span>
        </div>
        <button onClick={handleCreateClick} className="btn btn-primary">
          <Plus size={18} />
          <span>Add Task</span>
        </button>
      </div>

      {/* Stats Summary */}
      <StatsCard 
        total={stats.total} 
        completed={stats.completed} 
        pending={stats.pending} 
      />

      {/* Glass container for list and filters */}
      <div className="glass-container">
        <TodoFilters />

        {todos.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <div className="empty-state-title">No tasks found</div>
            <p className="empty-state-desc">
              Try adjusting your filters or search term, or create a new task to get started.
            </p>
            <button onClick={handleCreateClick} className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
              <Plus size={16} />
              <span>Create Todo</span>
            </button>
          </div>
        ) : (
          <div className="todo-list-wrapper">
            {todos.map((todo) => (
              <TodoItem 
                key={todo.id} 
                todo={todo} 
                onEdit={handleEditClick} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Form Modal */}
      <TodoForm 
        isOpen={isFormOpen} 
        onClose={handleCloseForm} 
        todoToEdit={todoToEdit} 
      />
    </main>
  );
}
