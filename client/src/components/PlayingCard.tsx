import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardSuit } from '@/hooks/useGameLogic';
import { motion, AnimatePresence } from 'framer-motion';

interface PlayingCardProps {
  card: Card;
  onClick: (id: string) => void;
}

const suitSymbols: Record<CardSuit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({ card, onClick }) => {
  const isRed = card.color === 'red';

  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, y: -100 }}
      animate={{ scale: 1, opacity: 1, y: 0, rotate: card.rotation }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="absolute cursor-pointer touch-none select-none"
      style={{
        left: `${card.x}%`,
        top: `${card.y}%`,
        transform: 'translate(-50%, -50%)', // Center the card on the coordinates
        zIndex: 10,
      }}
      onPointerDown={(e) => {
        e.preventDefault(); // Prevent default touch actions
        onClick(card.id);
      }}
    >
      <div className={cn(
        "w-32 h-48 md:w-48 md:h-72 bg-card rounded-xl shadow-lg border-2 flex flex-col justify-between p-3 md:p-6 transition-transform active:scale-95", // Increased size
        "hover:shadow-xl",
        isRed ? "text-[oklch(0.65_0.18_30)] border-[oklch(0.65_0.18_30)]" : "text-[oklch(0.25_0.02_260)] border-[oklch(0.25_0.02_260)]"
      )}>
        {/* Top Left */}
        <div className="flex flex-col items-center leading-none">
          <span className="text-3xl md:text-5xl font-bold font-serif">{card.number === 1 ? 'A' : card.number === 11 ? 'J' : card.number === 12 ? 'Q' : card.number === 13 ? 'K' : card.number}</span>
          <span className="text-2xl md:text-4xl">{suitSymbols[card.suit]}</span>
        </div>

        {/* Center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
           <span className="text-6xl md:text-8xl opacity-20">{suitSymbols[card.suit]}</span>
        </div>

        {/* Bottom Right (Rotated) */}
        <div className="flex flex-col items-center leading-none rotate-180">
          <span className="text-3xl md:text-5xl font-bold font-serif">{card.number === 1 ? 'A' : card.number === 11 ? 'J' : card.number === 12 ? 'Q' : card.number === 13 ? 'K' : card.number}</span>
          <span className="text-2xl md:text-4xl">{suitSymbols[card.suit]}</span>
        </div>
      </div>
    </motion.div>
  );
};
