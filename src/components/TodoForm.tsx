'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { X } from 'lucide-react';
import { createTodo, updateTodo } from '@/app/actions/todoActions';
import { Priority } from '@prisma/client';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: Date | null;
}

interface TodoFormProps {
  isOpen: boolean;
  onClose: () => void;
  todoToEdit?: Todo | null;
}

// Utility to format Date object into YYYY-MM-DD for input field
const formatDateForInput = (date: Date | null): string => {
  if (!date) return '';
  const d = new Date(date);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  const year = d.getFullYear();
  return [year, month, day].join('-');
};

export default function TodoForm({ isOpen, onClose, todoToEdit }: TodoFormProps) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  // Sync state with edit target when modal opens or edits target changes
  useEffect(() => {
    if (todoToEdit) {
      setTitle(todoToEdit.title);
      setDescription(todoToEdit.description || '');
      setPriority(todoToEdit.priority);
      setDueDate(formatDateForInput(todoToEdit.dueDate));
    } else {
      // Clear fields for new todo
      setTitle('');
      setDescription('');
      setPriority(Priority.MEDIUM);
      setDueDate('');
    }
    setError('');
  }, [todoToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setError('');

    startTransition(async () => {
      try {
        const payload = {
          title,
          description: description || null,
          priority,
          dueDate: dueDate || null,
        };

        if (todoToEdit) {
          await updateTodo(todoToEdit.id, payload);
        } else {
          await createTodo(payload);
        }

        onClose();
      } catch (err: any) {
        setError(err.message || 'An error occurred. Please try again.');
      }
    });
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal-content">
        <div className="modal-header">
          <h2>{todoToEdit ? 'Edit Todo' : 'Create New Todo'}</h2>
          <button onClick={onClose} className="btn-icon" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="todo-form">
          {error && <div className="form-error-msg">{error}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="todo-title">Title *</label>
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              disabled={isPending}
              className="input-field"
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="todo-desc">Description</label>
            <textarea
              id="todo-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add some details..."
              disabled={isPending}
              className="textarea-field"
              maxLength={500}
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label" htmlFor="todo-priority">Priority</label>
              <select
                id="todo-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                disabled={isPending}
                className="select-field"
              >
                <option value={Priority.LOW}>Low</option>
                <option value={Priority.MEDIUM}>Medium</option>
                <option value={Priority.HIGH}>High</option>
              </select>
            </div>

            <div className="form-group flex-1">
              <label className="form-label" htmlFor="todo-duedate">Due Date</label>
              <input
                id="todo-duedate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={isPending}
                className="input-field"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn btn-primary"
            >
              {isPending ? 'Saving...' : todoToEdit ? 'Save Changes' : 'Create Todo'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
