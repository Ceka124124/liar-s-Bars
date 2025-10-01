import React from 'react';
import { Card as CardType } from '../types';
import { CardComponent } from './Card';

interface PlayerHandProps {
  hand: CardType[];
  selectedCards: CardType[];
  onCardSelect: (card: CardType) => void;
  isAnimating: boolean;
}

export const PlayerHand: React.FC<PlayerHandProps> = ({ hand, selectedCards, onCardSelect, isAnimating }) => {
  return (
    <div className={`absolute bottom-24 left-1/2 -translate-x-1/2 transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
      <div className="flex justify-center items-end space-x-[-3rem]">
        {hand.map((card) => (
          <CardComponent
            key={card.id}
            card={card}
            isSelected={selectedCards.some(sc => sc.id === card.id)}
            onClick={() => onCardSelect(card)}
          />
        ))}
      </div>
    </div>
  );
};