
export enum Suit {
  Spades = '♠',
  Hearts = '♥',
  Diamonds = '♦',
  Clubs = '♣',
}

export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export interface Player {
  uid: string;
  name: string;
  profileImage: string;
  isOnline: boolean;
  cardCount: number;
  seatIndex: number; // e.g., 1-4
  isHost?: boolean;
}

export interface BoardState {
    pileCount: number;
    lastPlay: Card[];
}

export interface GameState {
  status: 'waiting' | 'in-progress' | 'finished';
  players: { [uid: string]: Player };
  playerOrder: string[];
  currentPlayer: string;
  currentRank: Rank;
  boardState: BoardState;
  lastMessage: string;
  winner?: string;
}

export interface RoomPlayer {
    uid: string;
    name: string;
    profileImage: string;
    isHost?: boolean;
}

export interface Room {
  id:string;
  name: string;
  status: 'waiting' | 'in-progress';
  playerCount: number;
  maxPlayers: number;
  players: { [uid: string]: RoomPlayer };
  hostId: string;
}

export interface ChatMessage {
    id: string;
    senderId: string;
    senderName: string;
    senderProfileImage?: string;
    text: string;
    timestamp: number;
}
