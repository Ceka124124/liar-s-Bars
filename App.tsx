
import React, { useState, useEffect, useCallback } from 'react';
import firebase from 'firebase/compat/app';
import { auth, db } from './firebase';
import { GameState, Card, Player, Room, Rank } from './types';

// Import components
import { LoginScreen } from './components/LoginScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { RoomScreen } from './components/RoomScreen';
import { GameBoard } from './components/GameBoard';
import { PlayerHand } from './components/PlayerHand';
import { ActionPanel } from './components/ActionPanel';
import { InfoPanel } from './components/InfoPanel';
import { Modal } from './components/Modal';
import { Chat } from './components/Chat';
import { Spinner } from './components/Spinner';

// Game logic utils
import { createDeck, shuffleDeck } from './utils/deck';
import { RussianRoulette } from './components/RussianRoulette';

type AppState = 'login' | 'lobby' | 'in-room' | 'in-game' | 'loading';
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>('loading');
    const [user, setUser] = useState<firebase.User | null>(null);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [roomData, setRoomData] = useState<Room | null>(null);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [playerHand, setPlayerHand] = useState<Card[]>([]);
    const [selectedCards, setSelectedCards] = useState<Card[]>([]);
    const [animatingCards, setAnimatingCards] = useState<Card[]>([]);
    const [modalInfo, setModalInfo] = useState<{ title: string; message: React.ReactNode } | null>(null);
    const [showRoulette, setShowRoulette] = useState(false);
    const [rouletteCallback, setRouletteCallback] = useState<((survived: boolean) => void) | null>(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(firebaseUser => {
            if (firebaseUser) {
                setUser(firebaseUser);
                if (!currentRoomId) {
                    setAppState('lobby');
                }
            } else {
                setUser(null);
                setAppState('login');
                setCurrentRoomId(null);
            }
        });
        return () => unsubscribe();
    }, [currentRoomId]);

    useEffect(() => {
        if (!currentRoomId || !user) return;

        const roomRef = db.ref(`rooms/${currentRoomId}`);
        const gameRef = db.ref(`games/${currentRoomId}`);
        const handRef = db.ref(`hands/${currentRoomId}/${user.uid}`);

        const onRoomUpdate = (snapshot: firebase.database.DataSnapshot) => {
            const data = snapshot.val();
            if (data) {
                setRoomData({ id: snapshot.key!, ...data });
                if (data.status === 'in-progress') setAppState('in-game');
                else setAppState('in-room');
            } else {
                setCurrentRoomId(null);
                setRoomData(null);
                setGameState(null);
                setAppState('lobby');
                setModalInfo({title: "Room Closed", message: "The host left or the room was closed."});
            }
        };

        const onGameUpdate = (snapshot: firebase.database.DataSnapshot) => setGameState(snapshot.val());
        const onHandUpdate = (snapshot: firebase.database.DataSnapshot) => setPlayerHand(snapshot.val() ? Object.values(snapshot.val()) : []);

        roomRef.on('value', onRoomUpdate);
        gameRef.on('value', onGameUpdate);
        handRef.on('value', onHandUpdate);

        return () => {
            roomRef.off('value', onRoomUpdate);
            gameRef.off('value', onGameUpdate);
            handRef.off('value', onHandUpdate);
        };
    }, [currentRoomId, user]);

    const handleLogin = async (starmakerUser: { stage_name: string, profile_image: string }) => {
        setAppState('loading');
        try {
            const { user: firebaseUser } = await auth.signInAnonymously();
            if (firebaseUser) {
                await firebaseUser.updateProfile({
                    displayName: starmakerUser.stage_name,
                    photoURL: starmakerUser.profile_image,
                });
                await auth.currentUser?.reload();
                setUser(auth.currentUser);
                setAppState('lobby');
            }
        } catch (error) {
            console.error("Firebase login failed:", error);
            setAppState('login');
        }
    };

    const handleJoinRoom = useCallback((roomId: string) => {
        setCurrentRoomId(roomId);
        setAppState('in-room');
    }, []);

    const handleLeaveRoom = useCallback(async () => {
        if (!user || !currentRoomId) return;
        
        await db.ref(`games/${currentRoomId}/players/${user.uid}/isOnline`).set(false);
        
        const roomRef = db.ref(`rooms/${currentRoomId}`);
        await roomRef.transaction(room => {
            if (room) {
                if (room.players && room.players[user.uid]) {
                    room.playerCount--;
                    delete room.players[user.uid];
                    if (room.hostId === user.uid && room.playerCount > 0) {
                        const newHostId = Object.keys(room.players)[0];
                        room.hostId = newHostId;
                        room.players[newHostId].isHost = true;
                    }
                }
                if (room.playerCount === 0) return null;
                return room;
            }
            return undefined;
        });

        setCurrentRoomId(null);
    }, [user, currentRoomId]);

    const handleStartGame = () => {
        if (!user || !currentRoomId || !roomData || roomData.hostId !== user.uid) return;
        
        const playersArray = Object.values(roomData.players);
        if (playersArray.length < 2) return;
        
        const shuffledPlayerIds = shuffleDeck(playersArray.map(p => p.uid));
        const deck = shuffleDeck(createDeck());
        const hands: { [playerId: string]: { [cardId: string]: Card } } = {};
        playersArray.forEach(p => hands[p.uid] = {});

        let playerIndex = 0;
        deck.forEach(card => {
            const playerId = shuffledPlayerIds[playerIndex];
            hands[playerId][card.id] = card;
            playerIndex = (playerIndex + 1) % shuffledPlayerIds.length;
        });

        const gamePlayers: { [uid: string]: Player } = {};
        playersArray.forEach((p, i) => {
            gamePlayers[p.uid] = {
                uid: p.uid, name: p.name, profileImage: p.profileImage, isOnline: true,
                cardCount: Object.keys(hands[p.uid]).length, seatIndex: i + 1, isHost: p.isHost
            };
        });

        const initialGameState: GameState = {
            status: 'in-progress', players: gamePlayers, playerOrder: shuffledPlayerIds,
            currentPlayer: shuffledPlayerIds[0], currentRank: '2',
            boardState: { pileCount: 0, lastPlay: [] },
            lastMessage: `Game started! ${gamePlayers[shuffledPlayerIds[0]].name} starts with 2s.`
        };

        const updates: { [key: string]: any } = {};
        updates[`/rooms/${currentRoomId}/status`] = 'in-progress';
        updates[`/games/${currentRoomId}`] = initialGameState;
        updates[`/hands/${currentRoomId}`] = hands;

        db.ref().update(updates);
    };

    const handleCardSelect = (card: Card) => {
        setSelectedCards(prev => prev.some(c => c.id === card.id) ? prev.filter(c => c.id !== card.id) : [...prev, card]);
    };
    
    const handlePlay = async () => {
        if (!user || !currentRoomId || !gameState || user.uid !== gameState.currentPlayer || selectedCards.length === 0) return;

        setAnimatingCards([...selectedCards]);
        setTimeout(() => setAnimatingCards([]), 1000);

        const updates: { [key: string]: any } = {};
        selectedCards.forEach(card => {
            updates[`/hands/${currentRoomId}/${user.uid}/${card.id}`] = null;
        });
        
        await db.ref().update(updates);

        db.ref(`games/${currentRoomId}`).transaction(currentGameState => {
            if (currentGameState) {
                currentGameState.players[user.uid].cardCount -= selectedCards.length;
                currentGameState.boardState.pileCount += selectedCards.length;
                currentGameState.boardState.lastPlay = selectedCards;
                currentGameState.lastMessage = `${user.displayName} played ${selectedCards.length} card(s).`;
                
                const currentPlayerIndex = currentGameState.playerOrder.indexOf(user.uid);
                const nextPlayerIndex = (currentPlayerIndex + 1) % currentGameState.playerOrder.length;
                currentGameState.currentPlayer = currentGameState.playerOrder[nextPlayerIndex];
                
                if (currentGameState.players[user.uid].cardCount === 0) {
                    currentGameState.status = 'finished';
                    currentGameState.winner = user.uid;
                    currentGameState.lastMessage = `${user.displayName} has won the game!`;
                }

                return currentGameState;
            }
            return currentGameState;
        });
        
        setSelectedCards([]);
    };

    const handlePass = () => {
        if (!user || !currentRoomId || !gameState || user.uid !== gameState.currentPlayer) return;

        db.ref(`games/${currentRoomId}`).transaction(currentGameState => {
            if(currentGameState) {
                if (currentGameState.boardState.pileCount === 0) return; // Cannot pass on an empty pile

                const currentPlayerIndex = currentGameState.playerOrder.indexOf(user.uid);
                const nextPlayerIndex = (currentPlayerIndex + 1) % currentGameState.playerOrder.length;
                const nextPlayerId = currentGameState.playerOrder[nextPlayerIndex];
                
                const lastPlayerId = currentGameState.playerOrder.find((_p, i, arr) => arr[(i + 1) % arr.length] === user.uid)!;
                
                if (nextPlayerId === lastPlayerId) {
                    // Everyone passed, clear the pile
                    const rankIndex = RANKS.indexOf(currentGameState.currentRank);
                    const nextRankIndex = (rankIndex + 1) % RANKS.length;
                    currentGameState.currentRank = RANKS[nextRankIndex];
                    currentGameState.boardState = { pileCount: 0, lastPlay: [] };
                    currentGameState.lastMessage = `Everyone passed! The pile is cleared. ${user.displayName} starts with ${currentGameState.currentRank}s.`
                } else {
                    currentGameState.currentPlayer = nextPlayerId;
                    currentGameState.lastMessage = `${user.displayName} passed.`;
                }
                
                return currentGameState;
            }
            return currentGameState;
        });
    };
    
    const handleCallBluff = () => {
        if (!user || !currentRoomId || !gameState || !gameState.boardState.lastPlay.length) return;
        
        const lastPlay = gameState.boardState.lastPlay;
        const currentRank = gameState.currentRank;
        const wasBluff = lastPlay.some(card => card.rank !== currentRank);

        const lastPlayerId = gameState.playerOrder.find((_p, i, arr) => arr[(i + 1) % arr.length] === gameState.currentPlayer)!;
        const challengerId = user.uid;
        
        setModalInfo({
            title: wasBluff ? "Bluff Caught!" : "Not a Bluff!",
            message: wasBluff ? 
                `${gameState.players[lastPlayerId].name} was bluffing! They take the pile.` :
                `It was not a bluff! ${gameState.players[challengerId].name}, you take the pile.`
        });
        
        // This logic should be a transaction, simplified for now
        setShowRoulette(true);
        setRouletteCallback(() => (survived: boolean) => {
            // Further penalty logic can be added here
        });
    };

    const renderContent = () => {
        switch (appState) {
            case 'login': return <LoginScreen onLogin={handleLogin} />;
            case 'lobby': return user ? <LobbyScreen user={user} onJoinRoom={handleJoinRoom} /> : <Spinner />;
            case 'in-room': return user && roomData ? <RoomScreen room={roomData} user={user} onStartGame={handleStartGame} onLeaveRoom={handleLeaveRoom} /> : <Spinner />;
            case 'in-game':
                if (!user || !gameState || !currentRoomId) return <Spinner />;
                const isMyTurn = gameState.currentPlayer === user.uid;
                const canCallBluff = gameState.boardState.pileCount > 0 && gameState.currentPlayer !== user.uid;

                if (gameState.status === 'finished' && gameState.winner) {
                     setModalInfo({
                        title: "Game Over",
                        message: `${gameState.players[gameState.winner]?.name || 'Someone'} has won!`
                    });
                }

                return (
                    <div className="w-screen h-screen bg-wood-dark overflow-hidden">
                        <GameBoard gameState={gameState} localPlayerId={user.uid} animatingCards={animatingCards} />
                        <InfoPanel gameState={gameState} localPlayerId={user.uid} />
                        <PlayerHand hand={playerHand} selectedCards={selectedCards} onCardSelect={handleCardSelect} isAnimating={animatingCards.length > 0} />
                        <ActionPanel 
                            isMyTurn={isMyTurn} canCallBluff={canCallBluff} selectedCardsCount={selectedCards.length}
                            onPlay={handlePlay} onPass={handlePass} onCallBluff={handleCallBluff}
                        />
                        <Chat roomId={currentRoomId} user={user} />
                    </div>
                );
            case 'loading':
            default: return <div className="min-h-screen bg-wood-dark flex items-center justify-center"><Spinner /></div>;
        }
    };

    return (
        <>
            {renderContent()}
            {modalInfo && <Modal title={modalInfo.title} onClose={() => setModalInfo(null)}>{modalInfo.message}</Modal>}
            {showRoulette && <RussianRoulette onResolve={(survived) => {
                setShowRoulette(false);
                if (rouletteCallback) rouletteCallback(survived);
            }} />}
        </>
    );
};

export default App;
