import React, { useState } from 'react';
import { Plus, Trash2, Check, Flame, Activity, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getLocalDateString, getTodayKey } from '../utils/dateUtils';

const CATEGORIES = [
  { id: 'fitness', name: 'Fitness & Health', icon: '💪' },
  { id: 'mind', name: 'Mind & Soul', icon: '🧘' },
  { id: 'learning', name: 'Study & Skills', icon: '📚' },
  { id: 'work', name: 'Work & Focus', icon: '💼' },
  { id: 'health', name: 'Nutrition / Water', icon: '🥗' },
];

export default function Habits({ habits = [], onAddHabit, onDeleteHabit, onToggleHabitDay }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(CATEGORIES[0].id);
  const [newDesc, setNewDesc] = useState('');

  const todayKey = getTodayKey();

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddHabit({
      title: newTitle,
      category: newCategory,
      description: newDesc,
    });

    setNewTitle('');
    setNewDesc('');
    setIsAdding(false);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#6366f1', '#f43f5e', '#06b6d4'],
    });
  };

  const handleCheckToday = (habitId, isCurrentlyCompleted) => {
    onToggleHabitDay(habitId, todayKey);

    if (!isCurrentlyCompleted) {
      const otherHabits = habits.filter(h => h.id !== habitId);
      const allOthersDone = otherHabits.every(h => h.history && h.history[todayKey]);
      if (allOthersDone) {
        triggerConfetti();
      }
    }
  };

  // Generate last 30 days matrix
  const getPast30Days = () => {
    const dates = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(getLocalDateString(d));
    }
    return dates;
  };

  const past30Days = getPast30Days();

  const getCategoryDetail = (catId) => {
    return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
  };

  return (
    <div className="space-y-6 animate-slide-in">

      {/* Header section with add button */}
      <div className="habits-header-row">
        <div className="habits-title-wrapper">
          <h2 className="habits-title">Daily Habits</h2>
          <p className="habits-subtitle">Create and tick off positive routines daily.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="btn-primary"
        >
          <Plus size={18} />
          <span>Add Habit</span>
        </button>
      </div>

      {/* Add Habit Panel */}
      {isAdding && (
        <form onSubmit={handleAdd} className="habit-form-card glass-panel space-y-4">
          <h3 className="weekly-title" style={{ textAlign: 'left' }}>Create New Habit</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Habit Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Meditate for 10 mins"
                className="input-glass"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="select-glass"
                style={{ background: '#0e0e18' }}
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id} style={{ background: '#0e0e18' }}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short Description (Optional)</label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="e.g. Focus on deep breathing and mindfulness"
              className="input-glass"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Create Habit
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Habits List */}
      {habits.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Activity size={40} style={{ color: '#6b7280', marginBottom: '16px' }} />
          <h3 className="weekly-title" style={{ marginBottom: '8px' }}>No habits created yet</h3>
          <p className="habits-subtitle" style={{ maxWidth: '280px', margin: '0 auto 16px' }}>
            Build healthy routines by adding your first daily habit now.
          </p>
          <button onClick={() => setIsAdding(true)} className="btn-primary">
            Add First Habit
          </button>
        </div>
      ) : (
        <div className="habits-list">
          {habits.map(habit => {
            const isCompletedToday = habit.history && habit.history[todayKey];
            const cat = getCategoryDetail(habit.category);

            // Calculate habit's current streak
            let currentStreak = 0;
            const tempDate = new Date();
            while (true) {
              const checkKey = getLocalDateString(tempDate);
              if (habit.history && habit.history[checkKey]) {
                currentStreak++;
                tempDate.setDate(tempDate.getDate() - 1);
              } else {
                if (checkKey === todayKey) {
                  tempDate.setDate(tempDate.getDate() - 1);
                  const yesterdayKey = getLocalDateString(tempDate);
                  if (habit.history && habit.history[yesterdayKey]) {
                    tempDate.setDate(tempDate.getDate() - 1);
                    continue;
                  }
                }
                break;
              }
            }

            // Calculate past 7 days completion rate
            let completedInPast7Days = 0;
            const tempVal = new Date();
            for (let i = 0; i < 7; i++) {
              const d = new Date(tempVal);
              d.setDate(tempVal.getDate() - i);
              const dateStr = getLocalDateString(d);
              if (habit.history && habit.history[dateStr]) {
                completedInPast7Days++;
              }
            }

            return (
              <div
                key={habit.id}
                className={`habit-card glass-panel glass-card-hover ${isCompletedToday ? 'completed' : ''}`}
              >
                {/* Top Info Header */}
                <div className="habit-top-row">
                  <div className="habit-meta-side">
                    <button
                      onClick={() => handleCheckToday(habit.id, isCompletedToday)}
                      className={`checkbox-circle-btn ${isCompletedToday ? 'checked' : ''}`}
                    >
                      <Check size={20} strokeWidth={3} />
                    </button>

                    <div className="habit-text-block">
                      <div className="habit-title-container">
                        <h3 className={`habit-title ${isCompletedToday ? 'checked' : ''}`}>
                          {habit.title}
                        </h3>
                        <span className={`category-tag ${habit.category}`}>
                          {cat.icon} {cat.name}
                        </span>
                      </div>
                      {habit.description && (
                        <p className="habit-desc">{habit.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="habit-action-side">
                    <div className="record-pill" title="Completions in the last 7 days">
                      <span>7-Day: {completedInPast7Days}/7</span>
                    </div>

                    <div className="streak-pill-interactive">
                      <Flame size={15} fill="currentColor" style={{ animation: 'pulse 2s infinite' }} />
                      <span>{currentStreak} Streak</span>
                    </div>

                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      className="delete-action-btn"
                      title="Delete Habit"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* 30 Day Contribution Calendar grid */}
                <div className="matrix-divider">
                  <div className="matrix-header-info">
                    <span>
                      <Calendar size={14} />
                      Consistency (Last 30 Days)
                    </span>
                    <span style={{ fontSize: '0.65rem', textTransform: 'none' }}>Click days to toggle history</span>
                  </div>

                  <div className="matrix-grid-scroll">
                    <div className="matrix-grid-cells">
                      {past30Days.map(dateStr => {
                        const completed = habit.history && habit.history[dateStr];
                        const dayNum = parseInt(dateStr.split('-')[2], 10);

                        return (
                          <div
                            key={dateStr}
                            onClick={() => onToggleHabitDay(habit.id, dateStr)}
                            className={`matrix-day-box ${completed ? 'completed' : 'missed'}`}
                            title={`${dateStr}: ${completed ? 'Completed' : 'Missed'}`}
                          >
                            {dayNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
