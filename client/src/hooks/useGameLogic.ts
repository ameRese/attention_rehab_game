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

export type GameState = 'menu' | 'playing' | 'paused' | 'finished';

export interface GameSettings {
  level: 'easy' | 'normal' | 'hard' | 'expert';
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
    // Handle legacy settings that might not have 'expert' type
    const parsed = saved ? JSON.parse(saved) : { level: 'normal', duration: 60, volume: 0.5 };
    return parsed;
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

    const soundMap = {
      correct: '', // No sound for correct
      wrong: '/sounds/soft_error.wav',
      deal: '/sounds/card_deal.wav',
    };

    if (soundMap[type]) {
      const audio = new Audio(soundMap[type]);
      // Lower volume specifically for card deal sound
      const volumeMultiplier = type === 'deal' ? 0.4 : 1.0;
      audio.volume = settings.volume * volumeMultiplier;
      audio.play().catch(e => console.error("Audio play failed", e));
    }
  }, [settings.volume]);

  const spawnCard = useCallback(() => {
    const createCard = (position: 'center' | 'left' | 'right'): Card => {
      const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
      const color: CardColor = (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
      const number = Math.floor(Math.random() * 13) + 1;
      
      let x = 50;
      if (position === 'left') x = 25;
      if (position === 'right') x = 75;
      // Note: The PlayingCard component handles centering via transform: translate(-50%, -50%)
      // So x=50 means the center of the card is at 50% of the screen width.

      return {
        id: Math.random().toString(36).substr(2, 9),
        suit,
        number,
        color,
        isVisible: true,
        x: x, 
        y: 50, // Fixed vertical center
        rotation: 0, // No rotation for better visibility
      };
    };

    // Expert mode logic: Spawn cards independently with random timing
    if (settings.level === 'expert') {
      // Always spawn both cards, but with a slight random delay between them
      // to simulate "almost simultaneous but slightly off" timing
      
      const cardLeft = createCard('left');
      const cardRight = createCard('right');
      
      // Random delay for the second card (0-300ms)
      const delay = Math.random() * 300;
      const firstIsLeft = Math.random() > 0.5;

      const spawnFirst = () => {
        setCards(prev => [...prev, firstIsLeft ? cardLeft : cardRight]);
        playSound('deal');
      };

      const spawnSecond = () => {
        setCards(prev => [...prev, firstIsLeft ? cardRight : cardLeft]);
        playSound('deal');
      };

      spawnFirst();
      setTimeout(spawnSecond, delay);

      // Expert mode: Faster disappearance
      const displayDuration = 1500; 

      // Cleanup logic needs to handle both cards
      const cleanupCard = (card: Card) => {
        setTimeout(() => {
          setCards(currentCards => {
            const remainingCards = currentCards.filter(c => c.id !== card.id);
            const wasPresent = currentCards.some(c => c.id === card.id);
            if (wasPresent && card.color === 'red') {
               setStats(prev => ({ ...prev, missedCount: prev.missedCount + 1 }));
            }
            return remainingCards;
          });
        }, displayDuration);
      };

      cleanupCard(cardLeft);
      // Second card cleanup is delayed by the same amount as its spawn
      setTimeout(() => cleanupCard(cardRight), delay);

    } else {
      // Standard logic for easy/normal/hard
      const newCards: Card[] = [];

      if (settings.level === 'hard') {
        // Spawn 2 cards (Left and Right)
        newCards.push(createCard('left'));
        newCards.push(createCard('right'));
      } else {
        // Spawn 1 card (Center)
        newCards.push(createCard('center'));
      }

      setCards(prev => [...prev, ...newCards]);
      playSound('deal');

      // Auto-remove card after some time (missed)
      const displayDuration = settings.level === 'easy' ? 3000 : settings.level === 'normal' ? 2000 : 2500; 
      
      setTimeout(() => {
        setCards(currentCards => {
          const remainingCards = currentCards.filter(c => !newCards.some(nc => nc.id === c.id));
          newCards.forEach(nc => {
            const wasPresent = currentCards.some(c => c.id === nc.id);
            if (wasPresent && nc.color === 'red') {
               setStats(prev => ({ ...prev, missedCount: prev.missedCount + 1 }));
            }
          });
          return remainingCards;
        });
      }, displayDuration);
    }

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
      if (gameState === 'paused') return; // Do not update time if paused

      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = settings.duration - elapsed;
      
      if (remaining <= 0) {
        endGame();
      } else {
        setTimeLeft(remaining);
      }
    }, 100);

    // Spawn Timer Logic
    const scheduleNextSpawn = () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      
      let nextInterval = 2000;
      if (settings.level === 'easy') {
        nextInterval = 2000;
      } else if (settings.level === 'normal') {
        // Normal: Randomize interval slightly (1200ms - 1800ms)
        nextInterval = 1200 + Math.random() * 600;
      } else if (settings.level === 'hard') {
        nextInterval = 1000;
      } else if (settings.level === 'expert') {
        nextInterval = 800;
      }

      spawnTimerRef.current = setTimeout(() => {
        spawnCard();
        scheduleNextSpawn(); // Schedule next spawn recursively
      }, nextInterval);
    };

    scheduleNextSpawn();

  }, [settings.duration, settings.level, spawnCard]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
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
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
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
    pauseGame: () => {
      setGameState('paused');
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      // Adjust start time to account for pause duration when resuming
      // (This simple implementation might drift, but sufficient for now. 
      //  Ideally we track 'pausedAt' and adjust 'startTimeRef' on resume)
    },
    resumeGame: () => {
      setGameState('playing');
      // Re-schedule spawn
      const scheduleNextSpawn = () => {
        if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
        let nextInterval = 2000;
        if (settings.level === 'easy') nextInterval = 2000;
        else if (settings.level === 'normal') nextInterval = 1200 + Math.random() * 600;
        else if (settings.level === 'hard') nextInterval = 1000;
        else if (settings.level === 'expert') nextInterval = 800;

        spawnTimerRef.current = setTimeout(() => {
          spawnCard();
          scheduleNextSpawn();
        }, nextInterval);
      };
      scheduleNextSpawn();
      
      // Adjust start time logic would be needed for precise timing, 
      // but for this iteration we'll accept slight timer drift or implement a pause offset later if needed.
      // For now, let's just let the timer loop continue but not decrement 'timeLeft' while paused.
    },
    quitGame: () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      setGameState('menu');
    }
  };
};
