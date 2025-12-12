import React from 'react';
import { useGameLogic } from '@/hooks/useGameLogic';
import { GameMenu } from '@/components/GameMenu';
import { GameResult } from '@/components/GameResult';
import { PlayingCard } from '@/components/PlayingCard';
import { AnimatePresence } from 'framer-motion';

export default function Home() {
  const {
    gameState,
    setGameState,
    settings,
    setSettings,
    stats,
    timeLeft,
    cards,
    startGame,
    handleCardClick,
  } = useGameLogic();

  const APP_VERSION = "1.1.4";

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#e6dccf] select-none touch-none">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 opacity-80"
        style={{
          backgroundImage: 'url(/images/wooden_table_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Game HUD (Only visible when playing) */}
      {gameState === 'playing' && (
        <div className="absolute top-0 left-0 right-0 p-4 z-40 flex justify-between items-start pointer-events-none">
          {/* Score Board */}
          <div className="bg-card/90 backdrop-blur shadow-lg rounded-xl p-3 border-2 border-primary/20 min-w-[120px]">
            <p className="text-xs font-bold text-muted-foreground uppercase">Score</p>
            <p className="text-3xl font-black text-primary tabular-nums">{stats.score}</p>
          </div>

          {/* Timer */}
          <div className={`bg-card/90 backdrop-blur shadow-lg rounded-xl p-3 border-2 min-w-[100px] flex flex-col items-center ${timeLeft <= 10 ? 'border-red-500 animate-pulse' : 'border-primary/20'}`}>
            <p className="text-xs font-bold text-muted-foreground uppercase">Time</p>
            <p className={`text-3xl font-black tabular-nums ${timeLeft <= 10 ? 'text-red-600' : 'text-primary'}`}>
              {timeLeft}
            </p>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="absolute inset-0 z-10 overflow-hidden touch-none">
        <AnimatePresence>
          {cards.map(card => (
            <PlayingCard 
              key={card.id} 
              card={card} 
              onClick={handleCardClick} 
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <div className="absolute inset-0 z-50 bg-black/20 backdrop-blur-[2px]">
            <GameMenu
              settings={settings}
              onSettingsChange={setSettings}
              onStart={startGame}
              highScore={stats.highScore}
              version={APP_VERSION}
            />
          </div>
        )}

        {gameState === 'finished' && (
          <div className="absolute inset-0 z-50">
            <GameResult
              stats={stats}
              onRetry={startGame}
              onHome={() => setGameState('menu')}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
