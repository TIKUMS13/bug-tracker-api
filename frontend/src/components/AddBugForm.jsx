import { useState, useEffect, useRef } from 'react';
import { fetchAllUsers } from '../api';

function AddBugForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Средний');
  const [assignee, setAssignee] = useState('');
  
  // Состояния для выбора пользователей
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Загружаем пользователей при монтировании компонента
  useEffect(() => {
    fetchAllUsers()
      .then(res => setUsers(res.data))
      .catch(err => console.error('Ошибка загрузки пользователей:', err));
  }, []);

  // Закрытие выпадающего списка при клике вне его
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      description: description.trim(),
      priority,
      assignee: assignee.trim() || 'Не назначен',
      sharedWith: selectedUsers.map(u => u.email)
    });

    // Очищаем форму
    setTitle('');
    setDescription('');
    setPriority('Средний');
    setAssignee('');
    setSelectedUsers([]);
    setSearchTerm('');
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedUsers.some(selected => selected.email === user.email)
  );

  const handleSelectUser = (user) => {
    setSelectedUsers([...selectedUsers, user]);
    setSearchTerm('');
    setIsDropdownOpen(false);
  };

  const handleRemoveUser = (email) => {
    setSelectedUsers(selectedUsers.filter(u => u.email !== email));
  };

  return (
    <form onSubmit={handleSubmit} className="add-form" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Название бага"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={100}
          style={{ flex: 2 }}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ flex: 1 }}>
          <option value="Низкий">Низкий</option>
          <option value="Средний">Средний</option>
          <option value="Высокий">Высокий</option>
        </select>
        <input
          type="text"
          placeholder="Исполнитель"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          maxLength={50}
          style={{ flex: 1 }}
        />
      </div>

      <textarea
        placeholder="Описание бага (необязательно)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontFamily: 'inherit', marginTop: '10px' }}
      />

      {/* Блок выбора пользователей с поиском */}
      <div style={{ position: 'relative', marginTop: '10px' }} ref={dropdownRef}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '5px' }}>Предоставить доступ:</div>
        
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '5px' }}>
          {selectedUsers.map(user => (
            <span key={user.id} style={{ background: '#e1f5fe', padding: '4px 8px', borderRadius: '12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              {user.email}
              <button type="button" onClick={() => handleRemoveUser(user.email)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'red', fontWeight: 'bold' }}>×</button>
            </span>
          ))}
        </div>

        <input
          type="text"
          placeholder="Начните вводить email для поиска..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setIsDropdownOpen(true); }}
          onClick={() => setIsDropdownOpen(true)}
          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }}
        />

        {isDropdownOpen && (
          <div style={{ 
            position: 'absolute', top: '100%', left: 0, right: 0, 
            background: 'white', border: '1px solid #ddd', borderRadius: '6px', 
            maxHeight: '150px', overflowY: 'auto', zIndex: 10, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' 
          }}>
            {filteredUsers.length === 0 ? (
              <div style={{ padding: '8px', color: '#999', fontSize: '14px' }}>Пользователи не найдены</div>
            ) : (
              filteredUsers.map(user => (
                <div 
                  key={user.id} 
                  onClick={() => handleSelectUser(user)}
                  style={{ padding: '8px', cursor: 'pointer', borderBottom: '1px solid #eee', fontSize: '14px' }}
                  onMouseEnter={(e) => e.target.style.background = '#f0f8ff'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  {user.email}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <button type="submit" style={{ marginTop: '15px', padding: '10px 20px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>➕ Добавить</button>
    </form>
  );
}

export default AddBugForm;