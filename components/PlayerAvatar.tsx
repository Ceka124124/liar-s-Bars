import React from 'react';
import { Player } from '../types';

interface PlayerAvatarProps {
  player: Player;
  isCurrentPlayer: boolean;
  position: 'top' | 'bottom' | 'left' | 'right';
}

const positionClasses = {
  top: 'top-4 left-1/2 -translate-x-1/2',
  bottom: 'bottom-4 left-1/2 -translate-x-1/2',
  left: 'left-4 top-1/2 -translate-y-1/2',
  right: 'right-4 top-1/2 -translate-y-1/2',
};

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ player, isCurrentPlayer, position }) => {
  return (
    <div className={`absolute ${positionClasses[position]} flex flex-col items-center p-2 rounded-lg transition-all duration-300 ${isCurrentPlayer ? 'bg-gold-text/30 scale-110' : 'bg-wood-light/50'}`}>
      <div className="flex items-center space-x-2">
        {player.profileImage && (
          <img src={player.profileImage} alt={player.name} className="w-10 h-10 rounded-full border-2 border-gold-text" />
        )}
        <div className="text-white font-bold text-lg">{player.name}</div>
      </div>
      <div className="flex items-center space-x-2 mt-1">
        <div className="w-8 h-12 bg-card-back border border-wood-light rounded-md"></div>
        <div className="text-gold-text text-2xl font-serif font-bold">{player.cardCount}</div>
      </div>
       {!player.isOnline && <div className="absolute -top-2 -right-2 text-xs bg-red-600 text-white px-2 py-1 rounded-full">OFFLINE</div>}
    </div>
  );
};