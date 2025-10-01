
import React from 'react';
import firebase from 'firebase/compat/app';
import { Room } from '../types';

interface RoomScreenProps {
  room: Room;
  user: firebase.User;
  onStartGame: () => void;
  onLeaveRoom: () => void;
}

export const RoomScreen: React.FC<RoomScreenProps> = ({ room, user, onStartGame, onLeaveRoom }) => {
  const isHost = room.hostId === user.uid;
  const players = room.players ? Object.values(room.players) : [];
  const canStart = players.length >= 2;

  return (
    <div className="min-h-screen bg-wood-dark text-white p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl bg-wood-light/80 rounded-xl shadow-2xl p-6 border-4 border-gold-text/50">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-serif text-gold-text">{room.name}</h1>
          <p className="text-lg text-gray-300">Waiting for players... ({players.length}/{room.maxPlayers})</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {players.map(player => (
            <div key={player.uid} className="flex items-center gap-3 bg-wood-dark/50 p-3 rounded-lg">
              {player.profileImage && <img src={player.profileImage} alt={player.name} className="w-12 h-12 rounded-full border-2 border-gold-text" />}
              <div>
                <p className="font-bold text-lg">{player.name}</p>
                {player.isHost && <p className="text-xs text-gold-text">Host</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          {isHost && (
            <button
              onClick={onStartGame}
              disabled={!canStart}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition-colors text-xl disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
            >
              {canStart ? 'Start Game' : `Need ${2 - players.length} more player(s)`}
            </button>
          )}
          <button
            onClick={onLeaveRoom}
            className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-8 rounded-lg transition-colors text-xl w-full sm:w-auto"
          >
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
};
