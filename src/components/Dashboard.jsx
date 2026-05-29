import React from 'react';
import { Award, Zap, CheckCircle2, Calendar, Flame } from 'lucide-react';

export default function Dashboard({ habits = [], todos = [], streak = 0 }) {
  const getTodayKey = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const todayKey = getTodayKey();
  
  // Calculate completion percentage for today
  const totalHabits = habits.length;
  const habitsCompletedToday = habits.filter(habit => {
    return habit.history && habit.history[todayKey];
  }).length;

  const completionPercentage = totalHabits > 0 ? Math.round((habitsCompletedToday / totalHabits) * 100) : 0;

  // Calculate To-Do statistics
  const totalTodos = todos.length;
  const completedTodos = todos.filter(t => t.completed).length;
  const activeTodos = totalTodos - completedTodos;
  const todoCompletionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  // Calculate total habit check-ins ever
  let totalCheckinsEver = 0;
  habits.forEach(h => {
    if (h.history) {
      totalCheckinsEver += Object.keys(h.history).filter(dateStr => h.history[dateStr]).length;
    }
  });

  // Generate data for the last 7 days
  const getWeeklyProgress = () => {
    const days = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = weekdays[d.getDay()];
      
      const habitsCount = habits.length;
      const completedOnDay = habits.filter(h => h.history && h.history[dateStr]).length;
      const percent = habitsCount > 0 ? Math.round((completedOnDay / habitsCount) * 100) : 0;

      days.push({
        dateStr,
        dayName,
        dateNum: d.getDate(),
        isToday: i === 0,
        percent,
        completedAll: habitsCount > 0 && completedOnDay === habitsCount,
        completedAny: completedOnDay > 0
      });
    }
    return days;
  };

  const weeklyProgress = getWeeklyProgress();

  // SVG Circle parameters for radial progress
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Welcome Banner */}
      <div className="dashboard-welcome-banner glass-panel">
        <div className="welcome-info">
          <h1 className="welcome-title">
            Welcome back to <span className="welcome-gradient-text">AuraHabit</span>
          </h1>
          <p className="welcome-subtitle">
            {completionPercentage === 100 
              ? "Amazing work! You hit all your habits today! 🌟" 
              : completionPercentage > 0 
              ? "You're doing great! Keep ticking off those goals." 
              : "Every day is a fresh canvas. Start your flow today!"}
          </p>
        </div>
        
        <div className="welcome-streak-badge">
          <div className="streak-text-block">
            <span className="streak-number">{streak} Days</span>
            <span className="streak-label">Current Streak</span>
          </div>
          <div className="streak-fire-badge">
            <Flame size={32} fill="currentColor" />
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="dashboard-grid">
        
        {/* Today's Habits completion circle */}
        <div className="stat-card glass-panel glass-card-hover">
          <h3 className="stat-card-title">Today's Habits</h3>
          <div className="radial-progress-wrapper">
            <div className="radial-container">
              <svg className="radial-svg">
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className="radial-circle-bg"
                />
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className="radial-circle-fg"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="radial-text-content">
                <span className="radial-percentage">{completionPercentage}%</span>
                <span className="radial-label">
                  {habitsCompletedToday}/{totalHabits} Done
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* General Stats summary */}
        <div className="stat-card glass-panel glass-card-hover">
          <div className="stat-card-header">
            <div>
              <h3 className="stat-card-title">Total Achievements</h3>
              <p className="stat-card-subtitle">All-time completion data</p>
            </div>
            <div className="stat-icon-wrapper cyan">
              <Award size={22} />
            </div>
          </div>

          <div className="stat-card-details">
            <div className="details-row">
              <span className="details-label">Total Habit Checks:</span>
              <span className="details-value cyan">{totalCheckinsEver}</span>
            </div>
            <div className="details-bar-track">
              <div className="details-bar-fill cyan" style={{ width: `${Math.min(100, totalCheckinsEver * 2)}%` }}></div>
            </div>
            <div className="details-row">
              <span className="details-label">Longest Streak:</span>
              <span className="details-value" style={{ color: 'white' }}>{streak} days</span>
            </div>
          </div>
        </div>

        {/* To-Do stats card */}
        <div className="stat-card glass-panel glass-card-hover">
          <div className="stat-card-header">
            <div>
              <h3 className="stat-card-title">Task Planner</h3>
              <p className="stat-card-subtitle">{activeTodos} tasks remaining</p>
            </div>
            <div className="stat-icon-wrapper pink">
              <CheckCircle2 size={22} />
            </div>
          </div>

          <div className="stat-card-details">
            <div className="details-row">
              <span className="details-label">Task Completion:</span>
              <span className="details-value pink">{todoCompletionRate}%</span>
            </div>
            <div className="details-bar-track">
              <div className="details-bar-fill pink" style={{ width: `${todoCompletionRate}%` }}></div>
            </div>
            <div className="details-summary-footer">
              <span>Completed: {completedTodos}</span>
              <span>Total: {totalTodos}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Weekly Progress Tracker */}
      <div className="weekly-activity-section glass-panel">
        <div className="weekly-header">
          <Calendar size={18} style={{ color: '#a78bfa' }} />
          <h3 className="weekly-title">This Week's Activity</h3>
        </div>
        
        <div className="weekly-grid">
          {weeklyProgress.map((day) => (
            <div 
              key={day.dateStr} 
              className={`weekly-day-card ${day.isToday ? 'today' : ''}`}
            >
              <span className="weekly-day-name">
                {day.dayName}
              </span>
              <div 
                className={`weekly-day-number ${
                  day.completedAll 
                    ? 'all-done' 
                    : day.completedAny
                    ? 'some-done'
                    : 'none-done'
                }`}
              >
                {day.dateNum}
              </div>
              <div className="weekly-mini-progress">
                <div 
                  className="weekly-mini-fill"
                  style={{ width: `${day.percent}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
