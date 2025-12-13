import React from 'react';
import { useGameLogic } from '@/hooks/useGameLogic';
import { GameMenu } from '@/components/GameMenu';
import { GameResult } from '@/components/GameResult';
import { PlayingCard } from '@/components/PlayingCard';
import { AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Pause, Play, X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
    pauseGame,
    resumeGame,
    quitGame,
  } = useGameLogic();

  const APP_VERSION = "1.2.0";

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

      {/* Game HUD (Only visible when playing or paused) */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <>
          {/* Top Left: Back to Title */}
          <div className="absolute top-4 left-4 z-50">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" className="bg-card/90 backdrop-blur border-primary/20 shadow-lg hover:bg-destructive/10">
                  <ArrowLeft className="h-6 w-6 text-primary" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>ゲームを終了しますか？</AlertDialogTitle>
                  <AlertDialogDescription>
                    現在のスコアは保存されません。タイトル画面に戻りますか？
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>キャンセル</AlertDialogCancel>
                  <AlertDialogAction onClick={quitGame} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    終了する
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {/* Top Right: Pause Button */}
          <div className="absolute top-4 right-4 z-50">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={pauseGame}
              className="bg-card/90 backdrop-blur border-primary/20 shadow-lg"
            >
              <Pause className="h-6 w-6 text-primary" />
            </Button>
          </div>

          {/* Center Top: Score & Timer */}
          <div className="absolute top-16 left-0 right-0 px-4 z-40 flex justify-center items-start gap-4 pointer-events-none">
            {/* Score Board */}
            <div className="bg-card/90 backdrop-blur shadow-lg rounded-xl p-3 border-2 border-primary/20 min-w-[120px] text-center">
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
        </>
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

        {/* Pause Menu Overlay */}
        {gameState === 'paused' && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-card p-8 rounded-xl shadow-2xl border-2 border-primary/20 flex flex-col gap-4 min-w-[300px]">
              <h2 className="text-2xl font-bold text-center text-primary mb-4">一時停止中</h2>
              <Button onClick={resumeGame} size="lg" className="w-full text-lg h-14">
                <Play className="mr-2 h-6 w-6" /> 再開する
              </Button>
              <Button onClick={quitGame} variant="outline" size="lg" className="w-full text-lg h-14">
                <X className="mr-2 h-6 w-6" /> タイトルへ戻る
              </Button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
