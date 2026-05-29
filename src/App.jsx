import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Flame, ClipboardList, Share2, Sparkles } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Habits from './components/Habits';
import Todos from './components/Todos';
import Social from './components/Social';

const DEFAULT_HABITS = [
  {
    id: 'h-1',
    title: 'Morning Yoga / Gym',
    category: 'fitness',
    description: 'Stretch or do a quick workout to start the day with energy.',
    history: {}
  },
  {
    id: 'h-2',
    title: 'Read 15 Pages',
    category: 'learning',
    description: 'Read a book, article, or documentation to grow.',
    history: {}
  },
  {
    id: 'h-3',
    title: 'Hydrate 3L Water',
    category: 'health',
    description: 'Keep a bottle nearby and track water intake.',
    history: {}
  }
];

const DEFAULT_TODOS = [
  { id: 't-1', text: 'Customize my habit list 📝', priority: 'medium', dueDate: '', completed: false },
  { id: 't-2', text: 'Try the Demo Friend simulator in Social Hub 🤝', priority: 'high', dueDate: '', completed: false }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('aurahabit_habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });
  
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('aurahabit_todos');
    return saved ? JSON.parse(saved) : DEFAULT_TODOS;
  });

  const [streak, setStreak] = useState(0);

  const getTodayKey = () => new Date().toISOString().split('T')[0];
  const todayKey = getTodayKey();

  useEffect(() => {
    localStorage.setItem('aurahabit_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('aurahabit_todos', JSON.stringify(todos));
  }, [todos]);

  // Recalculate Streak
  useEffect(() => {
    if (habits.length === 0) {
      setStreak(0);
      return;
    }

    let calculatedStreak = 0;
    const tempDate = new Date();
    
    while (true) {
      const dateStr = tempDate.toISOString().split('T')[0];
      const completedCount = habits.filter(h => h.history && h.history[dateStr]).length;
      
      if (completedCount > 0) {
        calculatedStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      } else {
        if (dateStr === todayKey) {
          tempDate.setDate(tempDate.getDate() - 1);
          const yesterdayStr = tempDate.toISOString().split('T')[0];
          const yesterdayCompleted = habits.filter(h => h.history && h.history[yesterdayStr]).length;
          
          if (yesterdayCompleted > 0) {
            tempDate.setDate(tempDate.getDate() - 1);
            continue;
          }
        }
        break;
      }
    }
    
    setStreak(calculatedStreak);
  }, [habits, todayKey]);

  const handleAddHabit = (newHabit) => {
    const habitObj = {
      id: `h-${Date.now()}`,
      title: newHabit.title,
      category: newHabit.category,
      description: newHabit.description || '',
      history: {}
    };
    setHabits([...habits, habitObj]);
  };

  const handleDeleteHabit = (id) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const handleToggleHabitDay = (habitId, dateStr) => {
    setHabits(habits.map(h => {
      if (h.id === habitId) {
        const historyCopy = { ...h.history };
        if (historyCopy[dateStr]) {
          delete historyCopy[dateStr];
        } else {
          historyCopy[dateStr] = true;
        }
        return {
          ...h,
          history: historyCopy
        };
      }
      return h;
    }));
  };

  const handleAddTodo = (newTodo) => {
    const todoObj = {
      id: `t-${Date.now()}`,
      text: newTodo.text,
      priority: newTodo.priority,
      dueDate: newTodo.dueDate,
      completed: false
    };
    setTodos([...todos, todoObj]);
  };

  const handleToggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <div className="app-layout">
      
      {/* Top Navbar Header */}
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">
            <Sparkles size={18} />
          </div>
          <span className="logo-text">
            AuraHabit
          </span>
        </div>

        {/* Navigation Tabs (Desktop) */}
        <nav className="nav-tabs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>
          
          <button
            onClick={() => setActiveTab('habits')}
            className={`tab-btn ${activeTab === 'habits' ? 'active' : ''}`}
          >
            <Flame size={16} />
            <span>Habits</span>
          </button>
          
          <button
            onClick={() => setActiveTab('todos')}
            className={`tab-btn ${activeTab === 'todos' ? 'active' : ''}`}
          >
            <ClipboardList size={16} />
            <span>Tasks</span>
          </button>
          
          <button
            onClick={() => setActiveTab('social')}
            className={`tab-btn ${activeTab === 'social' ? 'active' : ''}`}
          >
            <Share2 size={16} />
            <span>Social Sync</span>
          </button>
        </nav>

        {/* User stats indicator */}
        <div className="streak-badge-container">
          <Flame size={15} />
          <span>{streak} Day Streak</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-container">
        {activeTab === 'dashboard' && (
          <Dashboard 
            habits={habits} 
            todos={todos} 
            streak={streak} 
          />
        )}
        
        {activeTab === 'habits' && (
          <Habits 
            habits={habits} 
            onAddHabit={handleAddHabit} 
            onDeleteHabit={handleDeleteHabit} 
            onToggleHabitDay={handleToggleHabitDay} 
          />
        )}
        
        {activeTab === 'todos' && (
          <Todos 
            todos={todos} 
            onAddTodo={handleAddTodo} 
            onToggleTodo={handleToggleTodo} 
            onDeleteTodo={handleDeleteTodo} 
          />
        )}
        
        {activeTab === 'social' && (
          <Social 
            habits={habits} 
          />
        )}
      </main>

      {/* Bottom Mobile Tab Bar */}
      <nav className="bottom-nav-mobile">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`mobile-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>
        
        <button
          onClick={() => setActiveTab('habits')}
          className={`mobile-tab-btn ${activeTab === 'habits' ? 'active' : ''}`}
        >
          <Flame size={20} />
          <span>Habits</span>
        </button>
        
        <button
          onClick={() => setActiveTab('todos')}
          className={`mobile-tab-btn ${activeTab === 'todos' ? 'active' : ''}`}
        >
          <ClipboardList size={20} />
          <span>Tasks</span>
        </button>
        
        <button
          onClick={() => setActiveTab('social')}
          className={`mobile-tab-btn ${activeTab === 'social' ? 'active' : ''}`}
        >
          <Share2 size={20} />
          <span>Social</span>
        </button>
      </nav>
    </div>
  );
}
