import React, { useState, useEffect, useRef } from 'react';
import firebase from 'firebase/compat/app';
import { db } from '../firebase';
import { ChatMessage } from '../types';

interface ChatProps {
  roomId: string;
  user: firebase.User;
}

export const Chat: React.FC<ChatProps> = ({ roomId, user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = db.ref(`chats/${roomId}`);

  useEffect(() => {
    const listener = chatRef.limitToLast(50).on('child_added', snapshot => {
      setMessages(prevMessages => [...prevMessages, { id: snapshot.key as string, ...snapshot.val() }]);
    });
    return () => {
        chatRef.off('child_added', listener);
    }
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const message: Omit<ChatMessage, 'id'> = {
      senderId: user.uid,
      senderName: user.displayName || 'Player',
      senderProfileImage: user.photoURL || undefined,
      text: newMessage,
      timestamp: firebase.database.ServerValue.TIMESTAMP as number,
    };
    
    chatRef.push(message);
    setNewMessage('');
  };

  return (
    <div className="absolute bottom-4 right-4 w-80 h-[26rem] bg-wood-light/80 backdrop-blur-sm rounded-xl shadow-lg flex flex-col text-white">
      <h3 className="text-lg font-bold text-gold-text p-3 border-b-2 border-gold-text/50">Chat</h3>
      <div className="flex-grow p-3 overflow-y-auto">
        {messages.map(msg => (
          <div key={msg.id} className={`flex items-start gap-2 mb-2 ${msg.senderId === user.uid ? 'flex-row-reverse' : ''}`}>
             {msg.senderProfileImage && <img src={msg.senderProfileImage} alt={msg.senderName} className="w-8 h-8 rounded-full" />}
             <div className={`${msg.senderId === user.uid ? 'text-right' : ''}`}>
                <p className={`text-xs ${msg.senderId === user.uid ? 'text-gold-text/80' : 'text-gray-300'}`}>{msg.senderName}</p>
                <p className={`inline-block p-2 rounded-lg ${msg.senderId === user.uid ? 'bg-blue-800/70' : 'bg-wood-dark/60'}`}>{msg.text}</p>
             </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="p-3 border-t-2 border-gold-text/50">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Say something..."
          className="w-full bg-wood-dark/70 p-2 rounded-md border border-gold-text/50 focus:outline-none focus:ring-2 focus:ring-gold-text"
        />
      </form>
    </div>
  );
};