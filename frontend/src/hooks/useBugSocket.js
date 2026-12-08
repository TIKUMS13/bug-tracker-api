import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'https://bug-tracker-api-production-44f7d32d.up.railway.app';

export function useBugSocket(bugId) {
    const socketRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);
    const [newComments, setNewComments] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [typingUsers, setTypingUsers] = useState([]);

    useEffect(() => {
        if (!bugId) return;
        const token = localStorage.getItem('token');
        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket']
        });
        socketRef.current = socket;

        socket.on('connect', () => {
            setIsConnected(true);
            socket.emit('join-bug', bugId);
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            setOnlineUsers([]);
            setTypingUsers([]);
        });

        socket.on('room-users', ({ users }) => {
            setOnlineUsers(users);
        });

        socket.on('new-comment', ({ comment }) => {
            setNewComments(prev => [...prev, comment]);
        });

        socket.on('user-joined', ({ email }) => {
            setOnlineUsers(prev => [...new Set([...prev, email])]);
        });

        socket.on('user-left', ({ email }) => {
            setOnlineUsers(prev => prev.filter(e => e !== email));
        });

        socket.on('user-typing', ({ email, isTyping }) => {
            setTypingUsers(prev =>
                isTyping
                    ? [...new Set([...prev, email])]
                    : prev.filter(e => e !== email)
            );
        });

        return () => {
            socket.emit('leave-bug', bugId);
            socket.disconnect();
        };
    }, [bugId]);

    const sendTyping = (isTyping) => {
        if (socketRef.current) {
            socketRef.current.emit('typing', { bugId, isTyping });
        }
    };

    return { isConnected, newComments, onlineUsers, typingUsers, sendTyping };
}