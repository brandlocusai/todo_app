'use client';

import React, { useTransition, useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function TodoFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const currentSearch = searchParams.get('search') || '';
  const currentStatus = searchParams.get('status') || 'all';
  const currentSort = searchParams.get('sortBy') || 'createdAt';

  const [searchVal, setSearchVal] = useState(currentSearch);

  // Sync state if URL changes externally
  useEffect(() => {
    setSearchVal(currentSearch);
  }, [currentSearch]);

  const updateParams = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null || value === '' || (key === 'status' && value === 'all') || (key === 'sortBy' && value === 'createdAt')) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  // Debounced search logic
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchVal !== currentSearch) {
        updateParams({ search: searchVal || null });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchVal]);

  const handleStatusChange = (status: 'all' | 'active' | 'completed') => {
    updateParams({ status });
  };

  const handleSortChange = (sortBy: 'createdAt' | 'dueDate' | 'priority') => {
    updateParams({ sortBy });
  };

  return (
    <div className="filters-wrapper">
      <div className="search-bar-wrapper">
        <Search className="search-icon" size={18} />
        <input
          type="text"
          placeholder="Search todos..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="controls-row">
        <div className="tabs-wrapper">
          <button
            onClick={() => handleStatusChange('all')}
            className={`tab-btn ${currentStatus === 'all' ? 'active-tab' : ''}`}
          >
            All
          </button>
          <button
            onClick={() => handleStatusChange('active')}
            className={`tab-btn ${currentStatus === 'active' ? 'active-tab' : ''}`}
          >
            Active
          </button>
          <button
            onClick={() => handleStatusChange('completed')}
            className={`tab-btn ${currentStatus === 'completed' ? 'active-tab' : ''}`}
          >
            Completed
          </button>
        </div>

        <div className="sort-wrapper">
          <SlidersHorizontal size={14} className="sort-icon" />
          <select
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value as any)}
            className="sort-select"
          >
            <option value="createdAt">Date Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>
    </div>
  );
}
