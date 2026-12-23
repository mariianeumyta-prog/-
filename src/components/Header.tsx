import React from 'react';
import { Monitor, Moon, Sun, ShieldCheck } from 'lucide-react';
import { PageId, ThemeMode } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  isAdmin: boolean;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'map', label: 'Карта' },
  { id: 'library', label: 'Бібліотека' },
  { id: 'geography', label: 'Географія' },
  { id: 'about', label: 'Про проєкт' },
  { id: 'contacts', label: 'Контакти' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  themeMode,
  onChangeTheme,
  isAdmin,
}) => {
  const isNavActive = (id: PageId) => {
    if (id === 'library' && currentPage === 'book-detail') return true;
    if (id === 'geography' && currentPage === 'settlement-detail') return true;
    return currentPage === id;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#FFFFFF]/90 dark:bg-[#111111]/90 backdrop-blur-md transition-colors">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Logo / Site Name -> Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-[#111111] dark:text-[#FFFFFF] hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6C545] cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Перейти на головну сторінку ЛітМапа України"
        >
          <BrandLogo size="md" />
        </button>

        {/* Zone 2: Navigation links */}
        <nav className="flex items-center gap-5 lg:gap-7" aria-label="Основна навігація">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6C545] ${
                  active
                    ? 'text-[#111111] dark:text-[#FFFFFF] font-semibold'
                    : 'text-[#111111]/65 dark:text-[#FFFFFF]/65 hover:text-[#111111] dark:hover:text-[#FFFFFF]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[20px] h-[2.5px] bg-[#F6C545]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme switcher (Light / Dark / System) */}
        <div className="flex items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#F6C545] text-[#111111] rounded-md cursor-pointer whitespace-nowrap shrink-0 hover:bg-[#e5b32e] transition-colors"
              title="Панель адміністратора"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Адмін</span>
            </button>
          )}
          <div
            className="inline-flex items-center p-0.5 rounded-lg border border-[#111111]/12 dark:border-[#FFFFFF]/15 bg-[#111111]/[0.03] dark:bg-[#FFFFFF]/[0.06]"
            role="group"
            aria-label="Перемикач теми оформлення"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              title="Світла тема"
              aria-label="Світла тема"
              aria-pressed={themeMode === 'light'}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                themeMode === 'light'
                  ? 'bg-[#F6C545] text-[#111111]'
                  : 'text-[#111111]/60 dark:text-[#FFFFFF]/60 hover:text-[#111111] dark:hover:text-[#FFFFFF]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              title="Темна тема"
              aria-label="Темна тема"
              aria-pressed={themeMode === 'dark'}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                themeMode === 'dark'
                  ? 'bg-[#F6C545] text-[#111111]'
                  : 'text-[#111111]/60 dark:text-[#FFFFFF]/60 hover:text-[#111111] dark:hover:text-[#FFFFFF]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('system')}
              title="Як на пристрої (системна)"
              aria-label="Системна тема"
              aria-pressed={themeMode === 'system'}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                themeMode === 'system'
                  ? 'bg-[#F6C545] text-[#111111]'
                  : 'text-[#111111]/60 dark:text-[#FFFFFF]/60 hover:text-[#111111] dark:hover:text-[#FFFFFF]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
