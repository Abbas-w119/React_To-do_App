import React, { useState, useEffect, useRef } from 'react';
import { Users, Copy, Check, AlertCircle, Wifi, WifiOff, RefreshCw, Flame, UserCheck } from 'lucide-react';

export default function Social({ habits = [], completionsLog = {} }) {
  const [myId, setMyId] = useState('');
  const [friendIdInput, setFriendIdInput] = useState('');
  const [peer, setPeer] = useState(null);
  const [connection, setConnection] = useState(null);
  const [connStatus, setConnStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const [friendHabits, setFriendHabits] = useState([]);
  const [friendName, setFriendName] = useState('');
  
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoChat, setDemoChat] = useState([]);
  
  const connRef = useRef(null);

  const getTodayKey = () => new Date().toISOString().split('T')[0];
  const todayKey = getTodayKey();

  useEffect(() => {
    let activePeer = null;

    import('peerjs').then(({ Peer }) => {
      const newPeer = new Peer({
        debug: 1
      });

      newPeer.on('open', (id) => {
        setMyId(id);
        setConnStatus('disconnected');
      });

      newPeer.on('error', (err) => {
        console.error('PeerJS error:', err);
        setConnStatus('error');
        setErrorMessage(`Connection error: ${err.type || 'Failed to connect to signaling server'}`);
      });

      newPeer.on('connection', (conn) => {
        handleIncomingConnection(conn);
      });

      setPeer(newPeer);
      activePeer = newPeer;
    }).catch(err => {
      console.error("Failed to load PeerJS module:", err);
      setConnStatus('error');
      setErrorMessage("Could not load P2P Sync engine.");
    });

    return () => {
      if (activePeer) {
        activePeer.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (connection && connStatus === 'connected') {
      try {
        connection.send({
          type: 'SYNC_HABITS',
          name: 'Your Friend',
          habits: habits.map(h => ({
            id: h.id,
            title: h.title,
            category: h.category,
            history: h.history || {}
          }))
        });
      } catch (err) {
        console.error("Failed to send sync update:", err);
      }
    }
  }, [habits, connection, connStatus]);

  const handleIncomingConnection = (conn) => {
    if (connRef.current) connRef.current.close();
    connRef.current = conn;
    setConnection(conn);
    setConnStatus('connecting');

    conn.on('open', () => {
      setConnStatus('connected');
      setIsDemoMode(false);
      setErrorMessage('');
      
      conn.send({
        type: 'SYNC_HABITS',
        name: 'Your Friend',
        habits: habits.map(h => ({
          id: h.id,
          title: h.title,
          category: h.category,
          history: h.history || {}
        }))
      });
    });

    conn.on('data', (data) => {
      if (data && data.type === 'SYNC_HABITS') {
        setFriendHabits(data.habits || []);
        setFriendName(data.name || 'Friend');
      }
    });

    conn.on('close', () => {
      setConnStatus('disconnected');
      setConnection(null);
    });

    conn.on('error', (err) => {
      setConnStatus('error');
      setErrorMessage("Data connection error occurred.");
    });
  };

  const connectToFriend = () => {
    if (!peer || !friendIdInput.trim()) return;
    
    setConnStatus('connecting');
    setErrorMessage('');
    
    const conn = peer.connect(friendIdInput.trim());
    handleIncomingConnection(conn);
  };

  const disconnectFriend = () => {
    if (connection) {
      connection.close();
    }
    setConnection(null);
    setConnStatus('disconnected');
    setFriendHabits([]);
  };

  const copyIdToClipboard = () => {
    if (!myId) return;
    navigator.clipboard.writeText(myId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleDemoMode = () => {
    const nextMode = !isDemoMode;
    setIsDemoMode(nextMode);
    
    if (nextMode) {
      disconnectFriend();
      setFriendName('Sophia (AI Friend)');
      setFriendHabits([
        { id: 'demo-1', title: 'Gym Workout Routine', category: 'fitness', history: { [todayKey]: false } },
        { id: 'demo-2', title: 'Read a Book (20 pages)', category: 'learning', history: { [todayKey]: true } },
        { id: 'demo-3', title: 'Drink 3L Water', category: 'health', history: { [todayKey]: false } },
        { id: 'demo-4', title: 'Mindful Meditation', category: 'mind', history: { [todayKey]: true } }
      ]);
      setDemoChat([
        { sender: 'sophia', text: "Hey! Ready to hit our habits together today? Let's stay consistent! 🔥" }
      ]);
    } else {
      setFriendHabits([]);
    }
  };

  useEffect(() => {
    if (!isDemoMode) return;

    const timer = setInterval(() => {
      setFriendHabits(prev => {
        const uncompleted = prev.filter(h => !h.history[todayKey]);
        if (uncompleted.length === 0) return prev;
        
        const randomHabit = uncompleted[Math.floor(Math.random() * uncompleted.length)];
        
        const updated = prev.map(h => {
          if (h.id === randomHabit.id) {
            return {
              ...h,
              history: { ...h.history, [todayKey]: true }
            };
          }
          return h;
        });

        setDemoChat(chat => [
          ...chat,
          { sender: 'sophia', text: `Just completed: "${randomHabit.title}"! Your turn! 💪` }
        ]);

        return updated;
      });
    }, 15000);

    return () => clearInterval(timer);
  }, [isDemoMode, todayKey]);

  return (
    <div className="space-y-6 animate-slide-in">
      
      {/* Header Info */}
      <div className="habits-title-wrapper">
        <h2 className="habits-title">Social Sync Hub</h2>
        <p className="habits-subtitle">Sync habits with friends and track progress side-by-side.</p>
      </div>

      <div className="social-grid-layout">
        
        {/* Connection Control Panel */}
        <div className="social-sidebar-panels">
          <div className="glass-panel space-y-4">
            <div className="sub-panel-title-wrapper">
              <Users size={20} style={{ color: 'var(--color-primary)' }} />
              <h3 className="sub-panel-title">Link with Friend</h3>
            </div>
            
            {/* My ID block */}
            <div className="share-id-group">
              <span className="form-label" style={{ textAlign: 'left' }}>Your Share ID</span>
              <div className="copy-input-wrapper">
                <input
                  type="text"
                  readOnly
                  value={myId || 'Generating connection...'}
                  className="input-glass"
                  style={{ fontFamily: 'monospace', fontSize: '0.75rem', background: 'rgba(0, 0, 0, 0.4)' }}
                  onClick={(e) => e.target.select()}
                />
                <button
                  onClick={copyIdToClipboard}
                  disabled={!myId}
                  className="copy-action-btn"
                  title="Copy Connection ID"
                >
                  {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Input Friend's ID */}
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">Connect to Friend ID</label>
              <input
                type="text"
                placeholder="Paste Friend's ID here"
                value={friendIdInput}
                onChange={(e) => setFriendIdInput(e.target.value)}
                disabled={connStatus === 'connected' || connStatus === 'connecting'}
                className="input-glass"
                style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
              />
            </div>

            {/* Connection Status & Actions */}
            <div className="form-group" style={{ paddingTop: '8px' }}>
              {connStatus === 'disconnected' && (
                <button
                  onClick={connectToFriend}
                  disabled={!friendIdInput.trim()}
                  className="btn-primary"
                  style={{ width: '100%' }}
                >
                  <Wifi size={16} />
                  <span>Establish Connection</span>
                </button>
              )}

              {connStatus === 'connecting' && (
                <div className="status-indicator-badge connecting">
                  <RefreshCw size={14} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
                  <span>Connecting, please wait...</span>
                </div>
              )}

              {connStatus === 'connected' && (
                <div className="space-y-4">
                  <div className="status-indicator-badge connected">
                    <Wifi size={16} />
                    <span>Connected with {friendName}</span>
                  </div>
                  <button
                    onClick={disconnectFriend}
                    className="btn-secondary"
                    style={{ width: '100%', color: '#f87171' }}
                  >
                    <WifiOff size={16} />
                    <span>Disconnect</span>
                  </button>
                </div>
              )}

              {connStatus === 'error' && (
                <div className="space-y-4">
                  <div className="status-indicator-badge error">
                    <AlertCircle size={16} style={{ flexShrink: 0 }} />
                    <span>{errorMessage}</span>
                  </div>
                  <button
                    onClick={() => {
                      setConnStatus('disconnected');
                      setErrorMessage('');
                    }}
                    className="btn-secondary"
                    style={{ width: '100%' }}
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Demo Mode Trigger Card */}
          <div className="glass-panel space-y-4">
            <div className="social-demo-header">
              <div style={{ textAlign: 'left' }}>
                <h4 className="weekly-title" style={{ fontSize: '0.95rem' }}>Demo / Sync Test</h4>
                <p className="habits-subtitle" style={{ fontSize: '0.75rem' }}>Simulate a virtual friend to test sync.</p>
              </div>
              <button
                type="button"
                onClick={handleToggleDemoMode}
                className={`toggle-switch-track ${isDemoMode ? 'on' : ''}`}
                title="Toggle Demo Friend"
              >
                <div className="toggle-switch-thumb" />
              </button>
            </div>
            
            {isDemoMode && (
              <div className="demo-chat-box">
                {demoChat.map((msg, idx) => (
                  <div key={idx} className="chat-bubble-row">
                    <span className="chat-bubble-name">Sophia</span>
                    <p className="chat-bubble-text">{msg.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sync Board Comparison panel */}
        <div className="social-main-panel">
          {(!connection && !isDemoMode) ? (
            <div className="glass-panel social-empty-state">
              <Users size={48} className="social-empty-icon" />
              <h3 className="social-empty-title">No Synced Connections</h3>
              <p className="social-empty-text">
                Connect with a friend by exchanging IDs, or activate **Demo Friend Mode** in the sidebar to test social synchronization.
              </p>
              <button onClick={handleToggleDemoMode} className="btn-secondary">
                <UserCheck size={16} style={{ color: 'var(--color-primary)' }} />
                <span>Activate Demo Friend</span>
              </button>
            </div>
          ) : (
            <div className="social-board-container">
              
              {/* Friend's habits list */}
              <div className="glass-panel friend-habits-panel">
                <h3 className="friend-habits-header">
                  {friendName}'s Habits Today
                </h3>
                
                <div className="friend-habits-list">
                  {friendHabits.length === 0 ? (
                    <p className="habits-subtitle" style={{ fontStyle: 'italic' }}>Waiting for friend to sync habits...</p>
                  ) : (
                    friendHabits.map(habit => {
                      const completed = habit.history && habit.history[todayKey];
                      
                      let streak = 0;
                      const tempDate = new Date();
                      while (true) {
                        const checkKey = tempDate.toISOString().split('T')[0];
                        if (habit.history && habit.history[checkKey]) {
                          streak++;
                          tempDate.setDate(tempDate.getDate() - 1);
                        } else {
                          if (checkKey === todayKey) {
                            tempDate.setDate(tempDate.getDate() - 1);
                            const yesterdayKey = tempDate.toISOString().split('T')[0];
                            if (habit.history && habit.history[yesterdayKey]) {
                              tempDate.setDate(tempDate.getDate() - 1);
                              continue;
                            }
                          }
                          break;
                        }
                      }

                      return (
                        <div 
                          key={habit.id}
                          className={`friend-habit-card ${completed ? 'completed' : ''}`}
                        >
                          <div className="friend-card-left">
                            <div className="friend-check-circle">
                              {completed ? <Check size={15} strokeWidth={3} /> : null}
                            </div>
                            <div>
                              <span className="friend-habit-name">
                                {habit.title}
                              </span>
                              <span className="friend-habit-cat">({habit.category})</span>
                            </div>
                          </div>

                          <div className="friend-streak-mini-pill">
                            <Flame size={12} fill="currentColor" />
                            <span>{streak} Streak</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Side-by-side metrics */}
              <div className="side-by-side-comparison-row">
                
                {/* You comparison card */}
                <div className="glass-panel compare-card-panel">
                  <h4 className="compare-title you">Your Habits</h4>
                  <div className="compare-stats-line">
                    <span className="compare-stats-label">Today's Completions:</span>
                    <span className="compare-stats-value">
                      {habits.filter(h => h.history && h.history[todayKey]).length} / {habits.length}
                    </span>
                  </div>
                  <div className="compare-bar-track">
                    <div 
                      className="compare-bar-fill you"
                      style={{ width: `${habits.length > 0 ? (habits.filter(h => h.history && h.history[todayKey]).length / habits.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Friend comparison card */}
                <div className="glass-panel compare-card-panel">
                  <h4 className="compare-title friend">{friendName}</h4>
                  <div className="compare-stats-line">
                    <span className="compare-stats-label">Today's Completions:</span>
                    <span className="compare-stats-value">
                      {friendHabits.filter(h => h.history && h.history[todayKey]).length} / {friendHabits.length}
                    </span>
                  </div>
                  <div className="compare-bar-track">
                    <div 
                      className="compare-bar-fill friend"
                      style={{ width: `${friendHabits.length > 0 ? (friendHabits.filter(h => h.history && h.history[todayKey]).length / friendHabits.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
