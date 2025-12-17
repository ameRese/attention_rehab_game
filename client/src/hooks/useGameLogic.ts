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
  const cardTimeoutsRef = useRef<{ [key: string]: { timeout: NodeJS.Timeout, endTime: number } }>({});
  const pausedAtRef = useRef<number>(0);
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
      const volumeMultiplier = type === 'deal' ? 0.3 : 1.0; // Lowered from 0.4 to 0.3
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

    // Helper to schedule card removal
    const scheduleCardRemoval = (card: Card, duration: number) => {
      const endTime = Date.now() + duration;
      const timeout = setTimeout(() => {
        setCards(currentCards => {
          const remainingCards = currentCards.filter(c => c.id !== card.id);
          const wasPresent = currentCards.some(c => c.id === card.id);
          if (wasPresent && card.color === 'red') {
             setStats(prev => ({ ...prev, missedCount: prev.missedCount + 1 }));
          }
          // Remove from tracking ref
          delete cardTimeoutsRef.current[card.id];
          return remainingCards;
        });
      }, duration);
      
      cardTimeoutsRef.current[card.id] = { timeout, endTime };
    };

    // Expert mode logic: Spawn cards independently with random timing
    if (settings.level === 'expert') {
      const cardLeft = createCard('left');
      const cardRight = createCard('right');
      
      const delay = Math.random() * 300;
      const firstIsLeft = Math.random() > 0.5;

      const spawnFirst = () => {
        setCards(prev => [...prev, firstIsLeft ? cardLeft : cardRight]);
        playSound('deal');
        scheduleCardRemoval(firstIsLeft ? cardLeft : cardRight, 1500);
      };

      const spawnSecond = () => {
        setCards(prev => [...prev, firstIsLeft ? cardRight : cardLeft]);
        playSound('deal');
        scheduleCardRemoval(firstIsLeft ? cardRight : cardLeft, 1500);
      };

      spawnFirst();
      setTimeout(spawnSecond, delay);

    } else {
      // Standard logic for easy/normal/hard
      const newCards: Card[] = [];

      if (settings.level === 'hard') {
        newCards.push(createCard('left'));
        newCards.push(createCard('right'));
      } else {
        newCards.push(createCard('center'));
      }

      setCards(prev => [...prev, ...newCards]);
      playSound('deal');

      const displayDuration = settings.level === 'easy' ? 3000 : settings.level === 'normal' ? 2000 : 2500; 
      
      newCards.forEach(card => {
        scheduleCardRemoval(card, displayDuration);
      });
    }

  }, [settings.level, playSound]);

  const startGame = useCallback(() => {
    window.scrollTo(0, 0); // Reset scroll position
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
        nextInterval = 1500; // Faster than 2000ms
      } else if (settings.level === 'normal') {
        // Normal: Randomize interval slightly (1000ms - 1500ms)
        nextInterval = 1000 + Math.random() * 500;
      } else if (settings.level === 'hard') {
        nextInterval = 1000;
      } else if (settings.level === 'expert') {
        nextInterval = 800;
      }

      spawnTimerRef.current = setTimeout(() => {
        requestAnimationFrame(() => {
          spawnCard();
        });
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

      // Clear timeout for this card as it's being removed
      if (cardTimeoutsRef.current[cardId]) {
        clearTimeout(cardTimeoutsRef.current[cardId].timeout);
        delete cardTimeoutsRef.current[cardId];
      }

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
      Object.values(cardTimeoutsRef.current).forEach(({ timeout }) => clearTimeout(timeout));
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
      pausedAtRef.current = Date.now();
      
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      
      // Pause all card removal timers
      Object.keys(cardTimeoutsRef.current).forEach(cardId => {
        clearTimeout(cardTimeoutsRef.current[cardId].timeout);
      });
    },
    resumeGame: () => {
      setGameState('playing');
      const pauseDuration = Date.now() - pausedAtRef.current;
      startTimeRef.current += pauseDuration; // Adjust game start time to account for pause

      // Resume card removal timers with remaining time
      Object.keys(cardTimeoutsRef.current).forEach(cardId => {
        const { endTime } = cardTimeoutsRef.current[cardId];
        const remainingTime = Math.max(0, endTime - pausedAtRef.current);
        
        // Update endTime for next pause
        cardTimeoutsRef.current[cardId].endTime = Date.now() + remainingTime;
        
        cardTimeoutsRef.current[cardId].timeout = setTimeout(() => {
          setCards(currentCards => {
            const card = currentCards.find(c => c.id === cardId);
            if (!card) return currentCards; // Already removed (clicked)

            const remainingCards = currentCards.filter(c => c.id !== cardId);
            if (card.color === 'red') {
               setStats(prev => ({ ...prev, missedCount: prev.missedCount + 1 }));
            }
            delete cardTimeoutsRef.current[cardId];
            return remainingCards;
          });
        }, remainingTime);
      });

      // Re-schedule spawn
      const scheduleNextSpawn = () => {
        if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
        let nextInterval = 2000;
        if (settings.level === 'easy') nextInterval = 1500;
        else if (settings.level === 'normal') nextInterval = 1000 + Math.random() * 500;
        else if (settings.level === 'hard') nextInterval = 1000;
        else if (settings.level === 'expert') nextInterval = 800;

        spawnTimerRef.current = setTimeout(() => {
          requestAnimationFrame(() => {
            spawnCard();
          });
          scheduleNextSpawn();
        }, nextInterval);
      };
      scheduleNextSpawn();
    },
    quitGame: () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      // Clear all card timeouts
      Object.values(cardTimeoutsRef.current).forEach(({ timeout }) => clearTimeout(timeout));
      cardTimeoutsRef.current = {};
      setCards([]); // Clear all cards from screen
      setGameState('menu');
    }
  };
};
