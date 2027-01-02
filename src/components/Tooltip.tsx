import React, { useState } from 'react';

interface TooltipProps {
  children: React.ReactNode;
  title: string;
  description: string;
  lore?: string;
  stats?: { label: string; value: string | number; icon?: React.ReactNode }[];
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  children,
  title,
  description,
  lore,
  stats,
  position = 'top',
  className = ''
}) => {
  const [visible, setVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  };

  return (
    <div 
      className={`relative inline-block group ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      
      {visible && (
        <div className={`mouse-only absolute z-50 pointer-events-none animate-fade-in ${positionClasses[position]}`}>
          <div className="w-72 sm:w-80 bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 shadow-2xl text-slate-100 flex flex-col gap-2">
            
            <h3 className="font-['Cinzel'] font-black text-base text-amber-400 tracking-wider leading-tight">
              {title}
            </h3>
            
            <p className="text-xs text-slate-300 leading-relaxed border-b border-slate-800 pb-2">
              {description}
            </p>
            
            {stats && stats.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-1">
                {stats.map((stat, idx) => (
                  <div key={idx} className="flex flex-col bg-slate-950/80 p-1.5 rounded-lg border border-slate-800 text-center">
                    <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">{stat.label}</span>
                    <span className="text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1">
                      {stat.icon}
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {lore && (
              <p className="text-[10px] italic text-slate-400 mt-1 leading-snug bg-slate-950/50 p-2 rounded-lg border-l-2 border-amber-500/30">
                "{lore}"
              </p>
            )}
            
            {/* Arrow indicator */}
            <div className={`absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-slate-700 rotate-45 ${
              position === 'top' ? 'bottom-[-6px] border-r border-b' : 
              position === 'bottom' ? 'top-[-6px] border-l border-t' : ''
            }`}></div>
          </div>
        </div>
      )}
    </div>
  );
};
