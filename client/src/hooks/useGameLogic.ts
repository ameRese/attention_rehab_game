import { useState, useEffect, useRef, useCallback } from 'react';

export type CardSuit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type CardColor = 'red' | 'black';

export interface Card {
  id: string;
  suit: CardSuit;
  number: number;
  color: CardColor;
  isVisible: boolean;
  x: number; // 0-100%
  y: number; // 0-100%
  rotation: number; // degrees
}

export type GameState = 'menu' | 'playing' | 'finished';

export interface GameSettings {
  level: 'easy' | 'normal' | 'hard';
  duration: number; // seconds
  volume: number; // 0-1
}

export interface GameStats {
  score: number;
  highScore: number;
  correctCount: number;
  wrongCount: number;
  missedCount: number;
}

const SUITS: CardSuit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = localStorage.getItem('rehab-game-settings');
    return saved ? JSON.parse(saved) : { level: 'normal', duration: 60, volume: 0.5 };
  });
  
  const [cards, setCards] = useState<Card[]>([]);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    correctCount: 0,
    wrongCount: 0,
    missedCount: 0,
  });
  const [timeLeft, setTimeLeft] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Load high score for the day
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const savedScore = localStorage.getItem(`rehab-game-highscore-${today}-${settings.level}`);
    if (savedScore) {
      setStats(prev => ({ ...prev, highScore: parseInt(savedScore, 10) }));
    }
  }, [settings.level]);

  // Save settings
  useEffect(() => {
    localStorage.setItem('rehab-game-settings', JSON.stringify(settings));
  }, [settings]);

  const playSound = useCallback((type: 'correct' | 'wrong' | 'deal') => {
    if (settings.volume === 0) return;

    const audio = new Audio(`/sounds/${type}.wav`);
    audio.volume = settings.volume;
    audio.play().catch(e => console.error("Audio play failed", e));
  }, [settings.volume]);

  const spawnCard = useCallback(() => {
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const color: CardColor = (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
    const number = Math.floor(Math.random() * 13) + 1;
    
    const newCard: Card = {
      id: Math.random().toString(36).substr(2, 9),
      suit,
      number,
      color,
      isVisible: true,
      x: Math.random() * 60 + 20, // 20-80%
      y: Math.random() * 40 + 20, // 20-60%
      rotation: Math.random() * 40 - 20, // -20 to 20 deg
    };

    setCards(prev => [...prev, newCard]);
    playSound('deal');

    // Auto-remove card after some time (missed)
    const displayDuration = settings.level === 'easy' ? 3000 : settings.level === 'normal' ? 2000 : 1500;
    
    setTimeout(() => {
      setCards(currentCards => {
        const targetCard = currentCards.find(c => c.id === newCard.id);
        if (targetCard && targetCard.isVisible) {
          // If it was a red card and we missed it, that's a miss. 
          // If it was black, ignoring it is correct behavior (or neutral).
          // Requirement says: "Red -> Tap to score", "Black -> Tap to lose points".
          // So missing a Red card is a missed opportunity.
          if (targetCard.color === 'red') {
             setStats(prev => ({ ...prev, missedCount: prev.missedCount + 1 }));
          }
          return currentCards.filter(c => c.id !== newCard.id);
        }
        return currentCards;
      });
    }, displayDuration);

  }, [settings.level, playSound]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setStats(prev => ({ ...prev, score: 0, correctCount: 0, wrongCount: 0, missedCount: 0 }));
    setCards([]);
    setTimeLeft(settings.duration);
    startTimeRef.current = Date.now();

    // Game Loop Timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = settings.duration - elapsed;
      
      if (remaining <= 0) {
        endGame();
      } else {
        setTimeLeft(remaining);
      }
    }, 100);

    // Spawn Timer
    const spawnInterval = settings.level === 'easy' ? 2000 : settings.level === 'normal' ? 1500 : 1000;
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    spawnTimerRef.current = setInterval(spawnCard, spawnInterval);

  }, [settings.duration, settings.level, spawnCard]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    setGameState('finished');
    
    // Update High Score
    setStats(prev => {
      const newHighScore = Math.max(prev.score, prev.highScore);
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`rehab-game-highscore-${today}-${settings.level}`, newHighScore.toString());
      return { ...prev, highScore: newHighScore };
    });
  }, [settings.level]);

  const handleCardClick = useCallback((cardId: string) => {
    setCards(currentCards => {
      const card = currentCards.find(c => c.id === cardId);
      if (!card) return currentCards;

      if (card.color === 'red') {
        // Correct
        setStats(prev => ({ ...prev, score: prev.score + 100, correctCount: prev.correctCount + 1 }));
        playSound('correct');
      } else {
        // Wrong
        setStats(prev => ({ ...prev, score: Math.max(0, prev.score - 50), wrongCount: prev.wrongCount + 1 }));
        playSound('wrong');
      }

      return currentCards.filter(c => c.id !== cardId);
    });
  }, [playSound]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, []);

  return {
    gameState,
    setGameState,
    settings,
    setSettings,
    stats,
    timeLeft,
    cards,
    startGame,
    handleCardClick,
  };
};
