import { useState, useEffect, useRef } from 'react';
import { shareMongoBug, fetchAllUsers } from '../api';

function BugItem({ bug, user, onDelete, onToggleStatus, onOpen }) {
  const priorityClass = `priority-${bug.priority.toLowerCase()}`;
  const statusClass = `status-${bug.status.toLowerCase().replace(' ', '-')}`;

  const canEdit = user?.role === 'admin' || Number(bug.ownerId) === Number(user?.id);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isShareModalOpen) {
      fetchAllUsers()
        .then(res => setUsers(res.data))
        .catch(err => console.error(err));
    }
  }, [isShareModalOpen]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleShareUser = async (email) => {
    try {
      await shareMongoBug(bug._id, email);
      alert(`Доступ успешно выдан пользователю ${email}!`);
      setIsShareModalOpen(false);
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка выдачи доступа');
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !bug.sharedWith?.some(shared => shared.email === u.email)
  );

  return (
    <>
      <li className="bug-item">
        <div className="bug-info">
          <strong>#{bug._id.slice(-4)} — {bug.title}</strong>
          <div className="meta">
            Приоритет: <span className={priorityClass}>{bug.priority}</span> |
            Статус: <span className={statusClass}>{bug.status}</span> |
            Исполнитель: {bug.assignee}
            
            {bug.sharedWith && bug.sharedWith.length > 0 && (
               <div style={{fontSize: '12px', color: '#3498db', marginTop: '6px', fontWeight: 'bold'}}>
                 👥 Доступ у: {bug.sharedWith.map(u => u.email).join(', ')}
               </div>
            )}
            {bug.comments && bug.comments.length > 0 && (
               <div style={{fontSize: '12px', color: '#8e44ad', marginTop: '6px'}}>
                 💬 Комментариев: {bug.comments.length}
               </div>
            )}
          </div>
        </div>
        <div className="actions" style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
          <button onClick={onOpen} style={{background: '#3498db', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer'}}>
            💬 Комментарии
          </button>

          <button onClick={() => onToggleStatus(bug._id)} className="btn-toggle">
            {bug.status === 'Готов' ? '↩️ Вернуть' : '✅ Готово'}
          </button>
          
          {canEdit && (
            <>
              <button 
                onClick={() => setIsShareModalOpen(true)} 
                style={{background: '#f39c12', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer'}}
              >
                🤝 Поделиться
              </button>
              <button onClick={() => onDelete(bug._id)} className="btn-delete">
                🗑️
              </button>
            </>
          )}
        </div>
      </li>

      {isShareModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', width: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Поделиться багом</h3>
              <button onClick={() => setIsShareModalOpen(false)} style={{ border: 'none', background: 'transparent', fontSize: '18px', cursor: 'pointer' }}>✖</button>
            </div>
            
            <p style={{ fontSize: '13px', color: '#666' }}>Выберите пользователя, чтобы дать доступ:</p>

            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <input
                type="text"
                placeholder="Начните вводить email..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setIsDropdownOpen(true); }}
                onClick={() => setIsDropdownOpen(true)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
              />

              {isDropdownOpen && (
                <div style={{ 
                  position: 'absolute', top: '100%', left: 0, right: 0, 
                  background: 'white', border: '1px solid #ddd', borderRadius: '6px', 
                  maxHeight: '200px', overflowY: 'auto', zIndex: 10, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' 
                }}>
                  {filteredUsers.length === 0 ? (
                    <div style={{ padding: '10px', color: '#999' }}>Пользователи не найдены</div>
                  ) : (
                    filteredUsers.map(u => (
                      <div 
                        key={u.id} 
                        onClick={() => handleShareUser(u.email)}
                        style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                        onMouseEnter={(e) => e.target.style.background = '#f0f8ff'}
                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                      >
                        {u.email}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default BugItem;