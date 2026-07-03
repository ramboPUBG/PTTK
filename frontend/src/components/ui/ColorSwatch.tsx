import React from 'react';

interface ColorSwatchProps {
  color: string;
  colorCode?: string;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function ColorSwatch({ color, colorCode, selected, onClick, size = 'md' }: ColorSwatchProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const hasColorCode = !!colorCode;
  
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        relative rounded-full border-2 transition-all overflow-hidden
        ${sizeClasses[size]}
        ${selected ? 'border-primary ring-2 ring-primary/20 scale-110' : 'border-transparent hover:scale-110'}
        ${!hasColorCode ? 'bg-muted border-border' : ''}
      `}
      style={hasColorCode ? { backgroundColor: colorCode } : undefined}
      title={color}
    >
      {/* If no color code is provided, show a slash or pattern to indicate multi-color/unknown */}
      {!hasColorCode && (
        <span className="absolute inset-0 flex items-center justify-center text-[8px] text-muted-foreground uppercase font-bold">
           {color.substring(0, 2)}
        </span>
      )}
    </button>
  );
}
