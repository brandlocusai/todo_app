import React from 'react';
import { CheckCircle2, ListTodo, Clock } from 'lucide-react';

interface StatsCardProps {
  total: number;
  completed: number;
  pending: number;
}

export default function StatsCard({ total, completed, pending }: StatsCardProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="stats-container">
      <div className="stats-card">
        <div className="stats-icon-wrapper total-icon">
          <ListTodo size={20} />
        </div>
        <div className="stats-info">
          <span className="stats-label">Total Tasks</span>
          <span className="stats-value">{total}</span>
        </div>
      </div>

      <div className="stats-card">
        <div className="stats-icon-wrapper completed-icon">
          <CheckCircle2 size={20} />
        </div>
        <div className="stats-info">
          <span className="stats-label">Completed</span>
          <span className="stats-value">{completed}</span>
        </div>
      </div>

      <div className="stats-card">
        <div className="stats-icon-wrapper pending-icon">
          <Clock size={20} />
        </div>
        <div className="stats-info">
          <span className="stats-label">Pending</span>
          <span className="stats-value">{pending}</span>
        </div>
      </div>

      <div className="stats-card progress-card">
        <div className="progress-info">
          <span className="stats-label">Progress</span>
          <span className="stats-value">{percentage}%</span>
        </div>
        <div className="progress-bar-bg">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
