import { useState } from 'react';
import BugList from './components/BugList';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return (
      <div className="app">
        <Login onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="user-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span>👤 {user.email} ({user.role})</span>
          {user.role === 'admin' && (
            <button 
              onClick={() => setIsAdminPanelOpen(true)}
              style={{ background: '#f39c12', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
            >
              👑 Панель админа
            </button>
          )}
        </div>
        <button onClick={handleLogout} className="btn-logout">Выйти</button>
      </div>
      <BugList user={user} />

      {isAdminPanelOpen && (
        <AdminPanel onClose={() => setIsAdminPanelOpen(false)} />
      )}
    </div>
  );
}

export default App;