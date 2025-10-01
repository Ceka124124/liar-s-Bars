
import React from 'react';
import { Card as CardType, Suit } from '../types';

interface CardProps {
  card: CardType;
  isSelected?: boolean;
  onClick?: () => void;
  isFaceDown?: boolean;
}

const suitColorClass = (suit: Suit) => {
  return suit === Suit.Hearts || suit === Suit.Diamonds ? 'text-red-500' : 'text-black';
};

export const CardComponent: React.FC<CardProps> = ({ card, isSelected, onClick, isFaceDown }) => {
  if (isFaceDown) {
    return (
      <div className="w-24 h-36 bg-card-back border-2 border-wood-light rounded-lg shadow-card flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-gold-text opacity-20"></div>
      </div>
    );
  }

  const color = suitColorClass(card.suit);

  return (
    <div
      onClick={onClick}
      className={`
        w-24 h-36 bg-white rounded-lg p-2 flex flex-col justify-between shadow-card 
        font-serif font-bold cursor-pointer transition-all duration-200 ease-in-out
        border-4 ${isSelected ? 'border-gold-text transform -translate-y-4' : 'border-transparent'}
        hover:transform hover:-translate-y-2 hover:shadow-card-hover
      `}
    >
      <div className={`text-left text-2xl ${color}`}>
        <div>{card.rank}</div>
        <div>{card.suit}</div>
      </div>
      <div className={`text-center text-4xl ${color}`}>{card.suit}</div>
      <div className={`text-right text-2xl transform rotate-180 ${color}`}>
        <div>{card.rank}</div>
        <div>{card.suit}</div>
      </div>
    </div>
  );
};
   