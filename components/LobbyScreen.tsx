
import React, { useState, useEffect } from 'react';
import firebase from 'firebase/compat/app';
import { db, auth } from '../firebase';
import { Room } from '../types';
import { Spinner } from './Spinner';

interface LobbyScreenProps {
  user: firebase.User;
  onJoinRoom: (roomId: string) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ user, onJoinRoom }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRoomName, setNewRoomName] = useState('');

  useEffect(() => {
    const roomsRef = db.ref('rooms').orderByChild('status').equalTo('waiting');
    const listener = roomsRef.on('value', snapshot => {
      const roomsData: Room[] = [];
      snapshot.forEach(childSnapshot => {
        roomsData.push({ id: childSnapshot.key as string, ...childSnapshot.val() });
      });
      setRooms(roomsData);
      setLoading(false);
    });

    return () => roomsRef.off('value', listener);
  }, []);

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !user) return;
    
    const newRoomRef = db.ref('rooms').push();
    const room: Omit<Room, 'id'> = {
      name: newRoomName,
      status: 'waiting',
      playerCount: 1,
      maxPlayers: 4,
      hostId: user.uid,
      players: {
        [user.uid]: {
          uid: user.uid,
          name: user.displayName || 'Player',
          profileImage: user.photoURL || '',
          isHost: true
        }
      }
    };
    newRoomRef.set(room).then(() => {
        if (newRoomRef.key) {
            onJoinRoom(newRoomRef.key);
        }
    });
    setNewRoomName('');
  };

  const handleJoinClick = (roomId: string) => {
    const roomRef = db.ref(`rooms/${roomId}`);
    roomRef.transaction(room => {
        if (room && room.playerCount < room.maxPlayers && room.status === 'waiting' && (!room.players || !room.players[user.uid])) {
            room.playerCount++;
            if (!room.players) room.players = {};
            room.players[user.uid] = {
                uid: user.uid,
                name: user.displayName || 'Player',
                profileImage: user.photoURL || '',
                isHost: false
            };
            return room;
        }
        return undefined; // abort transaction
    }).then(({ committed }) => {
        if (committed) {
            onJoinRoom(roomId);
        } else {
            alert("Failed to join room. It might be full, in-progress, or you are already in it.");
        }
    });
  };

  return (
    <div className="min-h-screen bg-wood-dark text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-5xl font-serif text-gold-text">Game Lobby</h1>
          <div className="flex items-center gap-4">
            <span className="text-lg">Welcome, {user.displayName}!</span>
            {user.photoURL && <img src={user.photoURL} alt="profile" className="w-12 h-12 rounded-full border-2 border-gold-text" />}
            <button onClick={() => auth.signOut()} className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg">
                Logout
            </button>
          </div>
        </div>

        <div className="bg-wood-light/80 rounded-xl shadow-2xl p-6 border-4 border-gold-text/50">
          <h2 className="text-3xl font-bold text-gold-text mb-4">Create a New Room</h2>
          <form onSubmit={handleCreateRoom} className="flex gap-4">
            <input
              type="text"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Room Name"
              className="flex-grow bg-wood-dark/70 p-3 rounded-md border border-gold-text/50 focus:outline-none focus:ring-2 focus:ring-gold-text text-lg"
            />
            <button type="submit" className="bg-gold-text hover:bg-gold-text/80 text-wood-dark font-bold py-3 px-8 rounded-lg text-xl">
              Create
            </button>
          </form>
        </div>

        <div className="mt-8">
            <h2 className="text-3xl font-bold text-gold-text mb-4">Available Rooms</h2>
            {loading ? <Spinner /> : rooms.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rooms.map(room => (
                        <div key={room.id} className="bg-wood-light/80 p-4 rounded-lg border-2 border-gold-text/30 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold">{room.name}</h3>
                                <p className="text-gray-300">{room.playerCount} / {room.maxPlayers} players</p>
                            </div>
                            <button onClick={() => handleJoinClick(room.id)} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg">
                                Join
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-400 text-lg">No available rooms. Why not create one?</p>
            )}
        </div>
      </div>
    </div>
  );
};
