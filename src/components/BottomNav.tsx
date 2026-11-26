import React from 'react';
import { BookOpenCheck, BookmarkCheck, Home, ScanLine } from 'lucide-react';
import { Language, NavTab } from '../types';
import { UI_COPY } from '../i18n';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  language: Language;
  vaultCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  language,
  vaultCount,
}) => {
  const copy = UI_COPY[language];

  const items: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: copy.navHome, icon: Home },
    { id: 'study', label: copy.navStudy, icon: BookOpenCheck },
    { id: 'scanner', label: copy.navScanner, icon: ScanLine },
    { id: 'vault', label: copy.navVault, icon: BookmarkCheck, badge: vaultCount },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2ECE8] shadow-[0_-4px_20px_rgba(15,23,42,0.04)] no-print"
    >
      <div className="max-w-3xl mx-auto px-2 py-2 grid grid-cols-4 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-50 text-emerald-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
