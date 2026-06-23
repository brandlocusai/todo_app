'use client';

import React, { useTransition } from 'react';
import { Calendar, Edit2, Trash2, Check } from 'lucide-react';
import { toggleTodo, deleteTodo } from '@/app/actions/todoActions';
import { Priority } from '@prisma/client';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface TodoItemProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
}

export default function TodoItem({ todo, onEdit }: TodoItemProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      try {
        await toggleTodo(todo.id, !todo.completed);
      } catch (error) {
        console.error('Failed to toggle:', error);
      }
    });
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${todo.title}"?`)) {
      startTransition(async () => {
        try {
          await deleteTodo(todo.id);
        } catch (error) {
          console.error('Failed to delete:', error);
        }
      });
    }
  };

  // Determine if task is overdue
  const isOverdue = React.useMemo(() => {
    if (!todo.dueDate || todo.completed) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(todo.dueDate);
    due.setHours(0, 0, 0, 0);
    
    return due < today;
  }, [todo.dueDate, todo.completed]);

  // Format date to local string
  const formattedDueDate = React.useMemo(() => {
    if (!todo.dueDate) return '';
    return new Date(todo.dueDate).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [todo.dueDate]);

  return (
    <div className={`todo-item-card ${todo.completed ? 'completed-item' : ''} ${isPending ? 'pending-action' : ''}`}>
      <div className="todo-item-left">
        <button 
          onClick={handleToggle}
          disabled={isPending}
          className={`checkbox-custom ${todo.completed ? 'checked' : ''}`}
          aria-label={todo.completed ? 'Mark task incomplete' : 'Mark task complete'}
        >
          {todo.completed && <Check size={14} />}
        </button>

        <div className="todo-content-wrapper">
          <span className="todo-title-text">{todo.title}</span>
          {todo.description && (
            <p className="todo-desc-text">{todo.description}</p>
          )}
          
          <div className="todo-meta-row">
            {/* Priority Badge */}
            <span className={`badge badge-${todo.priority.toLowerCase()}`}>
              {todo.priority}
            </span>

            {/* Due Date Indicator */}
            {todo.dueDate && (
              <span className={`due-date-indicator ${isOverdue ? 'overdue' : ''}`}>
                <Calendar size={12} />
                <span>{isOverdue ? `Overdue: ${formattedDueDate}` : `Due: ${formattedDueDate}`}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="todo-item-actions">
        <button 
          onClick={() => onEdit(todo)}
          disabled={isPending}
          className="btn-icon" 
          title="Edit Task"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={handleDelete}
          disabled={isPending}
          className="btn-icon btn-icon-danger" 
          title="Delete Task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
