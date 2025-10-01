import React from 'react';
// FIX: Import `Suit` to use enum members for type safety.
import { GameState, Player, Card, Suit } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { CardComponent } from './Card';

interface GameBoardProps {
    gameState: GameState;
    localPlayerId: string;
    animatingCards: Card[];
}

export const GameBoard: React.FC<GameBoardProps> = ({ gameState, localPlayerId, animatingCards }) => {
    const { players, currentPlayer, boardState } = gameState;
    const localPlayer = players ? players[localPlayerId] : null;
    
    const playerArray: Player[] = players ? Object.values(players) : [];
    // Fix: Explicitly type player `p` to resolve property access errors.
    const otherPlayers = playerArray.filter((p: Player) => p.uid !== localPlayerId);

    const getPositionForSeat = (localSeat: number, targetSeat: number, totalPlayers: number): 'bottom' | 'top' | 'left' | 'right' => {
        if (localSeat === targetSeat) return 'bottom';
        const diff = (targetSeat - localSeat + totalPlayers) % totalPlayers;
        if (totalPlayers === 2) return 'top';
        if (totalPlayers === 3) return diff === 1 ? 'left' : 'right';
        if (totalPlayers === 4) {
            if (diff === 1) return 'left';
            if (diff === 2) return 'top';
            return 'right';
        }
        return 'top'; // fallback
    };
    
    const totalPlayers = playerArray.length;
    const localPlayerSeat = localPlayer?.seatIndex ?? 1;

    return (
        <div className="relative w-full h-full overflow-hidden">
            {/* Table Felt */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[80vw] h-[80vh] max-w-[1200px] max-h-[800px] bg-table-felt rounded-[5rem] shadow-2xl border-8 border-wood-light">
                </div>
            </div>

            {/* Center Pile */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center space-x-4">
               {/* FIX: Use Suit.Spades enum member instead of a string literal to match the 'Suit' type. */}
               {boardState.pileCount > 0 && <CardComponent card={{ id: 'back', suit: Suit.Spades, rank: '2' }} isFaceDown={true} />}
               <div className="text-center">
                    <div className="text-white text-xl font-bold">Pile</div>
                    <div className="text-gold-text text-4xl font-serif">{boardState.pileCount}</div>
               </div>
            </div>

            {/* Animating Cards */}
            <div className="absolute bottom-40 left-1/2 -translate-x-1/2 flex justify-center">
                {animatingCards.map((card, index) => (
                    <div key={card.id} className="absolute animate-play-card" style={{ marginLeft: `${(index - animatingCards.length / 2) * 20}px` }}>
                        <CardComponent card={card} />
                    </div>
                ))}
            </div>

            {/* Players */}
            {localPlayer && <PlayerAvatar player={localPlayer} isCurrentPlayer={localPlayer.uid === currentPlayer} position="bottom" />}
            {otherPlayers.map((player) => (
                <PlayerAvatar 
                    key={player.uid} 
                    player={player} 
                    isCurrentPlayer={player.uid === currentPlayer} 
                    position={getPositionForSeat(localPlayerSeat, player.seatIndex, totalPlayers)}
                />
            ))}
        </div>
    );
}