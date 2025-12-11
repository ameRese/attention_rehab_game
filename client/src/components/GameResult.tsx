import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GameStats } from '@/hooks/useGameLogic';
import { RotateCcw, Home, Trophy, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface GameResultProps {
  stats: GameStats;
  onRetry: () => void;
  onHome: () => void;
}

export const GameResult: React.FC<GameResultProps> = ({ stats, onRetry, onHome }) => {
  const isNewRecord = stats.score >= stats.highScore && stats.score > 0;

  return (
    <div className="flex items-center justify-center min-h-screen p-4 z-50 relative bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.5 }}
      >
        <Card className="w-full max-w-md shadow-2xl border-4 border-primary">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-4xl font-black text-primary font-serif">
              終了！
            </CardTitle>
            {isNewRecord && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-yellow-500 font-bold text-xl flex items-center justify-center gap-2 mt-2"
              >
                <Trophy className="w-6 h-6 fill-current" />
                New Record!
              </motion.div>
            )}
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            
            {/* Score Display */}
            <div className="text-center space-y-1 bg-secondary/30 p-6 rounded-xl border-2 border-dashed border-primary/20">
              <p className="text-muted-foreground font-bold uppercase tracking-widest text-sm">Total Score</p>
              <p className="text-6xl font-black text-primary tabular-nums tracking-tighter">
                {stats.score}
              </p>
            </div>

            {/* Detailed Stats */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle2 className="w-6 h-6 mx-auto text-green-600 mb-1" />
                <p className="text-xs text-muted-foreground font-bold">正解</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{stats.correctCount}</p>
              </div>
              <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="w-6 h-6 mx-auto text-red-600 mb-1" />
                <p className="text-xs text-muted-foreground font-bold">お手つき</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{stats.wrongCount}</p>
              </div>
              <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg border border-orange-200 dark:border-orange-800">
                <AlertCircle className="w-6 h-6 mx-auto text-orange-600 mb-1" />
                <p className="text-xs text-muted-foreground font-bold">見逃し</p>
                <p className="text-xl font-bold text-orange-700 dark:text-orange-400">{stats.missedCount}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <Button 
                variant="outline" 
                size="lg" 
                className="flex-1 h-14 text-lg font-bold border-2"
                onClick={onHome}
              >
                <Home className="mr-2 w-5 h-5" />
                メニュー
              </Button>
              <Button 
                size="lg" 
                className="flex-1 h-14 text-lg font-bold shadow-lg"
                onClick={onRetry}
              >
                <RotateCcw className="mr-2 w-5 h-5" />
                もう一度
              </Button>
            </div>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
