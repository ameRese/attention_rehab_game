import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { GameSettings, GameStats } from '@/hooks/useGameLogic';
import { Volume2, Clock, Trophy, Play } from 'lucide-react';

interface GameMenuProps {
  settings: GameSettings;
  onSettingsChange: (newSettings: GameSettings) => void;
  onStart: () => void;
  highScore: number;
  version: string;
}

export const GameMenu: React.FC<GameMenuProps> = ({
  settings,
  onSettingsChange,
  onStart,
  highScore,
  version,
}) => {
  return (
    <div className="flex items-center justify-center min-h-screen p-4 z-50 relative">
      <Card className="w-full max-w-md shadow-2xl bg-card/95 backdrop-blur-sm border-primary/20">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary font-serif">
            Attention Rehab
          </CardTitle>
          <p className="text-muted-foreground">赤のカードをタップしてください</p>
        </CardHeader>
        <CardContent className="space-y-8">
          
          {/* High Score Display */}
          <div className="flex items-center justify-center space-x-2 bg-secondary/50 p-4 rounded-lg border border-border">
            <Trophy className="w-6 h-6 text-yellow-500" />
            <div className="text-center">
              <p className="text-sm text-muted-foreground font-bold">
                今日の最高得点 ({
                  settings.level === 'easy' ? 'かんたん' : 
                  settings.level === 'normal' ? 'ふつう' : 
                  settings.level === 'hard' ? 'むずかしい' : 'げきむず'
                })
              </p>
              <p className="text-3xl font-black text-primary">{highScore}</p>
            </div>
          </div>

          {/* Level Selection */}
          <div className="space-y-3">
            <Label className="text-lg font-bold">難易度</Label>
            <RadioGroup
              value={settings.level}
              onValueChange={(val: 'easy' | 'normal' | 'hard' | 'expert') => 
                onSettingsChange({ ...settings, level: val })
              }
              className="flex justify-between"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="easy" id="easy" />
                <Label htmlFor="easy" className="cursor-pointer">かんたん</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="normal" />
                <Label htmlFor="normal" className="cursor-pointer">ふつう</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hard" id="hard" />
                <Label htmlFor="hard" className="cursor-pointer">むずかしい</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="expert" id="expert" />
                <Label htmlFor="expert" className="cursor-pointer text-red-600 font-bold">げきむず</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Duration Selection */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Clock className="w-5 h-5" /> 制限時間
              </Label>
              <span className="font-mono font-bold">{settings.duration}秒</span>
            </div>
            <Slider
              value={[settings.duration]}
              min={30}
              max={180}
              step={10}
              onValueChange={(val) => onSettingsChange({ ...settings, duration: val[0] })}
              className="py-4"
            />
          </div>

          {/* Volume Selection */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <Label className="text-lg font-bold flex items-center gap-2">
                <Volume2 className="w-5 h-5" /> 音量
              </Label>
              <span className="font-mono font-bold">{Math.round(settings.volume * 100)}%</span>
            </div>
            <Slider
              value={[settings.volume]}
              min={0}
              max={1}
              step={0.1}
              onValueChange={(val) => onSettingsChange({ ...settings, volume: val[0] })}
              className="py-4"
            />
          </div>

          {/* Start Button */}
          <Button 
            onClick={onStart} 
            className="w-full h-16 text-2xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95"
            size="lg"
          >
            <Play className="mr-2 w-8 h-8" fill="currentColor" />
            ゲームスタート
          </Button>

          {/* Version Info */}
          <div className="text-center pt-4">
            <span className="text-xs text-muted-foreground/50 font-mono">v{version}</span>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};
