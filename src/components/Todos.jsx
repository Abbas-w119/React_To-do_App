import React, { useState } from 'react';
import { Plus, Trash2, Check, Calendar, ClipboardList } from 'lucide-react';

export default function Todos({ todos = [], onAddTodo, onToggleTodo, onDeleteTodo }) {
  const [newText, setNewText] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [filter, setFilter] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;

    onAddTodo({
      text: newText,
      priority: newPriority,
      dueDate: newDueDate || null
    });

    setNewText('');
    setNewDueDate('');
    setNewPriority('medium');
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Header Title */}
      <div className="habits-title-wrapper">
        <h2 className="habits-title">Task Planner</h2>
        <p className="habits-subtitle">Organize and execute your one-off goals.</p>
      </div>

      {/* Task input form */}
      <form onSubmit={handleSubmit} className="todo-form-panel glass-panel">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">What needs to be done?</label>
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="e.g. Clean room, complete assignment..."
              className="input-glass"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="select-glass"
              style={{ background: '#0e0e18' }}
            >
              <option value="high" style={{ background: '#0e0e18' }}>🔴 High</option>
              <option value="medium" style={{ background: '#0e0e18' }}>🟡 Medium</option>
              <option value="low" style={{ background: '#0e0e18' }}>🔵 Low</option>
            </select>
          </div>
        </div>

        <div className="form-actions" style={{ justifyContent: 'space-between', width: '100%' }}>
          <div className="form-group" style={{ width: '100%', maxWidth: '250px' }}>
            <label className="form-label">Due Date (Optional)</label>
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="input-glass"
              style={{ padding: '10px 14px' }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ padding: '12px 30px', alignSelf: 'flex-end' }}>
            <Plus size={18} />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Task filters */}
      <div className="todos-filter-tabs">
        {['all', 'active', 'completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`todo-filter-btn ${filter === f ? 'active' : ''}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      {filteredTodos.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <ClipboardList size={40} style={{ color: '#6b7280', marginBottom: '16px' }} />
          <h3 className="weekly-title" style={{ marginBottom: '8px' }}>No tasks in this category</h3>
          <p className="habits-subtitle" style={{ maxWidth: '280px', margin: '0 auto' }}>
            {filter === 'all' 
              ? 'Your to-do list is clean! Sit back or add a task.' 
              : filter === 'active' 
              ? 'Everything is checked off! Good job.' 
              : 'Work on your active tasks to see them here.'}
          </p>
        </div>
      ) : (
        <div className="todos-list-stack">
          {filteredTodos.map(todo => (
            <div
              key={todo.id}
              className={`todo-card glass-panel glass-card-hover ${todo.completed ? 'completed' : ''}`}
            >
              <div className="todo-left-section">
                <button
                  onClick={() => onToggleTodo(todo.id)}
                  className={`todo-checkbox-btn ${todo.completed ? 'checked' : ''}`}
                >
                  <Check size={16} strokeWidth={3} />
                </button>

                <div className="todo-text-wrapper">
                  <p className={`todo-title ${todo.completed ? 'checked' : ''}`}>
                    {todo.text}
                  </p>
                  
                  <div className="todo-tags-row">
                    <span className={`priority-badge ${todo.priority}`}>
                      {todo.priority}
                    </span>

                    {todo.dueDate && (
                      <span className="due-date-label">
                        <Calendar size={12} />
                        <span>Due: {new Date(todo.dueDate).toLocaleDateString()}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onDeleteTodo(todo.id)}
                className="delete-action-btn"
                title="Delete Task"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
