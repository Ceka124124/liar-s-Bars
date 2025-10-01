import React from 'react';

interface ActionPanelProps {
  isMyTurn: boolean;
  canCallBluff: boolean;
  selectedCardsCount: number;
  onPlay: () => void;
  onPass: () => void;
  onCallBluff: () => void;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({ isMyTurn, canCallBluff, selectedCardsCount, onPlay, onPass, onCallBluff }) => {
  const buttonClass = "bg-gold-text/80 hover:bg-gold-text text-wood-dark font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-4">
      {isMyTurn ? (
        <>
          <button onClick={onPlay} disabled={selectedCardsCount === 0} className={buttonClass}>
            Play {selectedCardsCount > 0 ? selectedCardsCount : ''} {selectedCardsCount === 1 ? 'Card' : 'Cards'}
          </button>
          <button onClick={onPass} className={buttonClass}>Pass</button>
        </>
      ) : (
        <button onClick={onCallBluff} disabled={!canCallBluff} className={buttonClass}>
          Call Bluff!
        </button>
      )}
    </div>
  );
};
