import { useState, useEffect } from 'react';
import BugItem from './BugItem';
import AddBugForm from './AddBugForm';
import BugDetail from './BugDetail';
import { fetchMongoBugs, addMongoBug, updateMongoBug, deleteMongoBug } from '../api';

function BugList({ user }) {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedBug, setSelectedBug] = useState(null);

  const loadBugs = async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchMongoBugs(signal);
      setBugs(response.data);
    } catch (err) {
      if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
        setError('Не удалось загрузить список багов из MongoDB.');
      }
    } finally {
      if (!signal || !signal.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadBugs(controller.signal);
    return () => controller.abort(); 
  }, []);

  const handleAdd = async (newBug) => {
    try {
      const response = await addMongoBug(newBug);
      setBugs(prev => [...prev, response.data]);
    } catch (err) {
      alert('Ошибка при добавлении бага в MongoDB');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить этот баг?')) return;
    const deletedBug = bugs.find(b => b._id === id);
    setBugs(prev => prev.filter(b => b._id !== id));
    try {
      await deleteMongoBug(id);
    } catch (err) {
      setBugs(prev => [...prev, deletedBug]);
      alert(err.response?.data?.error || 'Ошибка при удалении бага');
    }
  };

  const handleToggleStatus = async (id) => {
    const bug = bugs.find(b => b._id === id);
    if (!bug) return;
    const newStatus = bug.status === 'Готов' ? 'Новый' : 'Готов';
    
    // Оптимистичное обновление
    setBugs(prev => prev.map(b => b._id === id ? { ...b, status: newStatus } : b));

    try {
      await updateMongoBug(id, { status: newStatus });
    } catch (err) {
      // Откат при ошибке
      setBugs(prev => prev.map(b => b._id === id ? bug : b));
      alert(err.response?.data?.error || 'Ошибка при обновлении статуса');
    }
  };

  const filteredBugs = filter === 'all' ? bugs : bugs.filter(b => b.status === filter);

  if (loading) return <div className="loading">⏳ Загрузка багов...</div>;
  if (error) return <div className="error-box"><p>❌ {error}</p><button onClick={() => loadBugs()} className="btn-retry">🔄 Повторить</button></div>;

  return (
    <div className="bug-list">
      <h1>🐛 Bug Tracker</h1>

      <div className="filter">
        <label>Фильтр по статусу: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Все</option>
          <option value="Новый">Новый</option>
          <option value="В работе">В работе</option>
          <option value="Готов">Готов</option>
        </select>
      </div>

      <AddBugForm onAdd={handleAdd} />

      {filteredBugs.length === 0 ? (
        <p className="empty">Нет багов по выбранному фильтру.</p>
      ) : (
        <ul className="bugs">
          {filteredBugs.map(bug => (
            <BugItem
              key={bug._id}
              bug={bug}
              user={user}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
              onOpen={() => setSelectedBug(bug)}
            />
          ))}
        </ul>
      )}

      {selectedBug && (
        <BugDetail 
          bug={selectedBug} 
          onClose={() => setSelectedBug(null)} 
        />
      )}
    </div>
  );
}

export default BugList;