// Fix: Implemented the InfoPanel component.
import React from 'react';
import { GameState } from '../types';

interface InfoPanelProps {
  gameState: GameState;
  localPlayerId: string;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ gameState, localPlayerId }) => {
  const { players, currentPlayer, currentRank, lastMessage } = gameState;
  const currentPlayerName = players[currentPlayer]?.name || '...';
  const isMyTurn = currentPlayer === localPlayerId;

  return (
    <div className="absolute top-24 left-4 bg-wood-light/80 backdrop-blur-sm p-4 rounded-xl shadow-lg text-white max-w-sm">
      <h2 className="text-2xl font-bold text-gold-text border-b-2 border-gold-text/50 pb-2 mb-2">Game Info</h2>
      <div className="space-y-2">
        <p>
          <span className="font-semibold">Current Turn: </span> 
          <span className={`font-bold ${isMyTurn ? 'text-green-400' : 'text-white'}`}>
            {isMyTurn ? 'Your Turn' : currentPlayerName}
          </span>
        </p>
        <p>
          <span className="font-semibold">Required Rank: </span>
          <span className="font-bold text-gold-text">{currentRank}s</span>
        </p>
        {lastMessage && (
            <p className="pt-2 border-t border-gold-text/20 mt-2">
                <span className="font-semibold">Last Move: </span>
                <span className="italic">{lastMessage}</span>
            </p>
        )}
      </div>
    </div>
  );
};
