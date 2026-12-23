import React from 'react';
import { Share2, Mail, Lock } from 'lucide-react';
import { PageId, SeasonId } from '../types';
import { SEASON_LABELS } from '../utils/helpers';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onShare: () => void;
  season: SeasonId;
  onChangeSeason: (s: SeasonId) => void;
  isAdmin: boolean;
}

const LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Головна' },
  { id: 'map', label: 'Карта' },
  { id: 'library', label: 'Бібліотека' },
  { id: 'geography', label: 'Географія' },
  { id: 'about', label: 'Про проєкт' },
  { id: 'contacts', label: 'Контакти' },
];

const SEASONS: SeasonId[] = ['winter', 'spring', 'summer', 'autumn'];

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onShare,
  season,
  onChangeSeason,
  isAdmin,
}) => {
  return (
    <footer className="relative z-20 border-t border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#FFFFFF] dark:bg-[#111111] transition-colors mt-16">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
          {/* Logo & Contact */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="self-start text-[#111111] dark:text-[#FFFFFF] cursor-pointer hover:opacity-80 transition-opacity"
            >
              <BrandLogo size="md" />
            </button>
            <p className="text-sm text-[#111111]/70 dark:text-[#FFFFFF]/70 max-w-sm leading-relaxed">
              Інтерактивний літературно-географічний простір, що поєднує українську літературу,
              авторів і міста України на єдиній карті.
            </p>
            <a
              href="mailto:support@litmapa.ua"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] dark:text-[#FFFFFF] hover:text-[#b8890b] dark:hover:text-[#F6C545] transition-colors w-fit"
            >
              <Mail className="w-4 h-4 text-[#F6C545]" />
              support@litmapa.ua
            </a>
          </div>

          {/* Repeated Navigation Links */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#111111]/50 dark:text-[#FFFFFF]/50">
              Розділи сайту
            </span>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="text-left text-sm text-[#111111]/75 dark:text-[#FFFFFF]/75 hover:text-[#111111] dark:hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Share & Seasonal Styling */}
          <div className="md:col-span-3 flex flex-col gap-4 items-start md:items-end">
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#F6C545] text-[#111111] rounded-lg hover:bg-[#e5b32e] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              <span>Поділитися сайтом</span>
            </button>

            <div className="flex flex-col items-start md:items-end gap-1.5">
              <span className="text-xs text-[#111111]/50 dark:text-[#FFFFFF]/50">
                Пора року фону
              </span>
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-[#111111]/12 dark:border-[#FFFFFF]/15">
                {SEASONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChangeSeason(s)}
                    className={`px-2 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      season === s
                        ? 'bg-[#111111] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#111111] font-medium'
                        : 'text-[#111111]/60 dark:text-[#FFFFFF]/60 hover:text-[#111111] dark:hover:text-[#FFFFFF]'
                    }`}
                  >
                    {SEASON_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55">
          <span>© 2026 ЛітМапа України. Усі права захищено. Захищено від індексації ШІ.</span>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 hover:text-[#111111] dark:hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isAdmin ? 'Панель адміністратора' : 'Вхід для адміністратора'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
