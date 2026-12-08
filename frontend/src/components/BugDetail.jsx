import { useState } from 'react';
import { useBugSocket } from '../hooks/useBugSocket';
import { addMongoComment, updateMongoBug } from '../api';

function BugDetail({ bug, onClose }) {
    const { isConnected, newComments, onlineUsers, typingUsers, sendTyping } = useBugSocket(bug._id);
    const [text, setText] = useState('');
    const [isEditingDesc, setIsEditingDesc] = useState(false);
    const [descValue, setDescValue] = useState(bug.description || '');
    const [currentBug, setCurrentBug] = useState(bug);

    const handleSend = async () => {
        if (!text.trim()) return;
        try {
            await addMongoComment(bug._id, text);
            setText('');
            sendTyping(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка при отправке');
        }
    };

    const handleTyping = (e) => {
        setText(e.target.value);
        sendTyping(e.target.value.length > 0);
    };

    const handleSaveDesc = async () => {
        try {
            const res = await updateMongoBug(bug._id, { description: descValue });
            setCurrentBug(res.data);
            setIsEditingDesc(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка при сохранении описания');
        }
    };

    const allComments = [...(currentBug.comments || []), ...newComments];

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
                <button onClick={onClose} style={{ float: 'right', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✖</button>
                <h2>{currentBug.title}</h2>
                <p>Статус: {currentBug.status} | Приоритет: {currentBug.priority}</p>
                
                <div style={{ margin: '15px 0', padding: '10px', background: '#f0f4f8', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>Описание:</strong>
                        {!isEditingDesc && (
                            <button onClick={() => setIsEditingDesc(true)} style={{ fontSize: '12px', cursor: 'pointer', background: 'none', border: 'none', color: '#3498db', textDecoration: 'underline' }}>
                                Редактировать
                            </button>
                        )}
                    </div>
                    {isEditingDesc ? (
                        <div style={{ marginTop: '8px' }}>
                            <textarea 
                                value={descValue} 
                                onChange={(e) => setDescValue(e.target.value)}
                                rows={3}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                            />
                            <div style={{ marginTop: '5px', display: 'flex', gap: '10px' }}>
                                <button onClick={handleSaveDesc} style={{ padding: '4px 12px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Сохранить</button>
                                <button onClick={() => { setIsEditingDesc(false); setDescValue(currentBug.description || ''); }} style={{ padding: '4px 12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Отмена</button>
                            </div>
                        </div>
                    ) : (
                        <p style={{ margin: '5px 0 0 0', color: '#555' }}>{currentBug.description || 'Описание отсутствует'}</p>
                    )}
                </div>

                <p style={{ fontSize: '13px', color: isConnected ? 'green' : 'red' }}>
                    {isConnected ? '🟢 Подключено к WebSocket' : '🔴 Отключено'}
                </p>
                
                {onlineUsers.length > 0 && (
                    <p style={{ fontSize: '12px', color: '#3498db', margin: '5px 0' }}>
                        Смотрят: {onlineUsers.join(', ')}
                    </p>
                )}

                {typingUsers.length > 0 && (
                    <p style={{ fontSize: '12px', color: '#e67e22', fontStyle: 'italic', margin: '5px 0' }}>
                        ✏️ {typingUsers.join(', ')} печатает...
                    </p>
                )}
                
                <hr style={{ margin: '20px 0' }} />
                <h3>Комментарии</h3>
                <div style={{ background: '#f9f9f9', padding: '10px', borderRadius: '8px', minHeight: '100px', marginBottom: '15px' }}>
                    {allComments.length === 0 ? <p style={{ color: '#999' }}>Нет комментариев</p> : allComments.map((c, i) => (
                        <div key={i} style={{ borderBottom: '1px solid #ddd', padding: '8px 0' }}>
                            <b>{c.author}</b>: {c.text}
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <input 
                        type="text" 
                        value={text} 
                        onChange={handleTyping} 
                        placeholder="Написать комментарий..." 
                        style={{ flex: 1, padding: '8px' }}
                    />
                    <button onClick={handleSend} style={{ padding: '8px 16px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Отправить</button>
                </div>
            </div>
        </div>
    );
}

export default BugDetail;