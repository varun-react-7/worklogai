import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface TooltipInfoProps {
  content: React.ReactNode;
}

export function TooltipInfo({ content }: TooltipInfoProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div 
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <button 
        type="button"
        className="text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
        aria-label="More information"
        onClick={(e) => {
          e.preventDefault();
          setIsVisible(!isVisible); // Toggle for mobile/touch
        }}
      >
        <Info className="h-4 w-4" />
      </button>

      {isVisible && (
        <div className="absolute top-full left-0 mt-2 z-50 w-72 p-4 rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95">
          <div className="text-xs leading-relaxed space-y-2">
            {content}
          </div>
        </div>
      )}
    </div>
  );
}
