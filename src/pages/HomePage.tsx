import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import ukraineMap from '@svg-maps/ukraine';
import { LiteraryData, PageId } from '../types';
import { BookCover } from '../components/EditorialVisuals';
import { pluralUk } from '../utils/helpers';

interface HomePageProps {
  data: LiteraryData;
  onSearch: (query: string) => void;
  onNavigate: (page: PageId) => void;
  onOpenBook: (bookId: string) => void;
  onOpenSettlementOnMap: (settlementId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  data,
  onSearch,
  onNavigate,
  onOpenBook,
  onOpenSettlementOnMap,
}) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; meta: string; value: string }[] = [];

    data.authors.forEach((a) => {
      if (a.fullName.toLowerCase().includes(q)) {
        results.push({ label: a.fullName, meta: 'Автор', value: a.fullName });
      }
    });
    data.books.forEach((b) => {
      if (b.title.toLowerCase().includes(q)) {
        results.push({ label: b.title, meta: 'Книга', value: b.title });
      }
    });
    data.settlements.forEach((s) => {
      if (s.name.toLowerCase().includes(q)) {
        results.push({ label: s.name, meta: 'Населений пункт', value: s.name });
      }
    });
    return results.slice(0, 6);
  }, [query, data]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query.trim());
  };

  const featuredBooks = data.books.slice(0, 5);

  return (
    <div className="relative z-20">
      {/* Hero section */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left editorial headline + search */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-xs font-semibold tracking-widest uppercase text-[#111111]/60 dark:text-[#FFFFFF]/60"
            >
              Інтерактивний літературно-географічний атлас
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.07] tracking-tight text-balance"
            >
              Літературна карта{' '}
              <span className="relative inline-block">
                України
                <span
                  className="absolute left-0 right-0 bottom-1 h-3 bg-[#F6C545] -z-10 opacity-85"
                  aria-hidden="true"
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="text-base sm:text-lg text-[#111111]/72 dark:text-[#FFFFFF]/72 max-w-2xl leading-relaxed"
            >
              Досліджуйте, як українські книги, письменники та культові локації оживають на
              мапі країни. Введіть ім’я автора, назву книги чи населеного пункту, щоб одразу
              перейти до потрібної точки.
            </motion.p>

            {/* Primary Search Box */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="relative max-w-2xl mt-2"
            >
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-xl border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#191919] focus-within:border-[#F6C545] transition-colors shadow-sm"
              >
                <div className="flex items-center gap-3 flex-1 px-3 py-1.5">
                  <Search className="w-5 h-5 text-[#111111]/45 dark:text-[#FFFFFF]/45 shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setTimeout(() => setFocused(false), 180)}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ім’я автора, назва книги або місто..."
                    className="w-full bg-transparent text-base text-[#111111] dark:text-[#FFFFFF] placeholder:text-[#111111]/45 dark:placeholder:text-[#FFFFFF]/45 focus:outline-none"
                    aria-label="Пошук автора, книги чи населеного пункту"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Пошук
                </button>
              </form>

              {/* Autocomplete dropdown */}
              {focused && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#191919] shadow-xl overflow-hidden z-30">
                  {suggestions.map((item, i) => (
                    <button
                      key={`${item.meta}-${item.label}-${i}`}
                      type="button"
                      onMouseDown={() => {
                        setQuery(item.value);
                        onSearch(item.value);
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-4 text-left hover:bg-[#F6C545]/20 transition-colors cursor-pointer border-b last:border-b-0 border-[#111111]/8 dark:border-[#FFFFFF]/8"
                    >
                      <span className="text-sm font-medium">{item.label}</span>
                      <span className="text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55">
                        {item.meta}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick search suggestions as quiet unboxed links */}
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55">
                <span>Швидкий пошук:</span>
                {['Київ', 'Львів', 'Доця', 'Сергій Жадан', 'Криворівня'].map((term, idx) => (
                  <React.Fragment key={term}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        onSearch(term);
                      }}
                      className="text-[#111111]/80 dark:text-[#FFFFFF]/80 underline underline-offset-4 decoration-[#F6C545] hover:text-[#111111] dark:hover:text-[#F6C545] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right miniature animated Ukraine map preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative p-5 rounded-xl border border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#F8F7F3] dark:bg-[#181818]">
              <svg
                viewBox={ukraineMap.viewBox}
                className="w-full h-auto"
                role="img"
                aria-label="Схематична карта України з літературними точками"
              >
                {ukraineMap.locations.map((region) => (
                  <path
                    key={region.id}
                    d={region.path}
                    className="fill-[#FFFFFF] dark:fill-[#222222] stroke-[#111111]/35 dark:stroke-[#FFFFFF]/30 transition-colors"
                    strokeWidth="1.2"
                  />
                ))}
                {data.settlements.map((s) => (
                  <g
                    key={s.id}
                    className="cursor-pointer group"
                    onClick={() => onOpenSettlementOnMap(s.id)}
                  >
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r="11"
                      className="fill-[#F6C545]/25 group-hover:fill-[#F6C545]/50 transition-colors pointer-events-none"
                    />
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r="5.5"
                      className="fill-[#F6C545] stroke-[#111111] dark:stroke-[#111111]"
                      strokeWidth="1.6"
                    />
                  </g>
                ))}
              </svg>

              <div className="mt-4 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10 flex items-center justify-between gap-4">
                <div className="text-xs text-[#111111]/65 dark:text-[#FFFFFF]/65 font-mono-num">
                  {data.settlements.length} {pluralUk(data.settlements.length, 'місто', 'міста', 'міст')} · {data.books.length} {pluralUk(data.books.length, 'книга', 'книги', 'книг')} · {data.locations.length} {pluralUk(data.locations.length, 'локація', 'локації', 'локацій')}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] dark:text-[#FFFFFF] hover:text-[#b8890b] dark:hover:text-[#F6C545] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Відкрити карту</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How to use / Purpose row */}
      <section className="border-y border-[#111111]/10 dark:border-[#FFFFFF]/10 bg-[#F8F7F3]/70 dark:bg-[#161616]/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#F6C545] flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"
                    fill="#FFFFFF"
                    stroke="#111111"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="12"
                    cy="10"
                    r="3"
                    fill="#F6C545"
                    stroke="#111111"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <h2 className="font-display text-2xl font-bold">Інтерактивна карта</h2>
              <p className="text-sm text-[#111111]/72 dark:text-[#FFFFFF]/72 leading-relaxed">
                Оберіть населений пункт на карті областей, щоби побачити всіх пов’язаних із ним
                авторів, книги та літературні локації в зручній бічній панелі.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4 cursor-pointer w-fit"
              >
                <span>Перейти до карти</span>
                <ArrowRight className="w-4 h-4 text-[#F6C545]" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#111111] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#111111] flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"
                    fill="#F6C545"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"
                    fill="#F6C545"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="font-display text-2xl font-bold">Бібліотека творів</h2>
              <p className="text-sm text-[#111111]/72 dark:text-[#FFFFFF]/72 leading-relaxed">
                Фільтруйте книги за алфавітом, роками видання, жанрами та авторами. Кожна
                картка відкриває повну сторінку твору з активними покликаннями та ISBN.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4 cursor-pointer w-fit"
              >
                <span>Відкрити бібліотеку</span>
                <ArrowRight className="w-4 h-4 text-[#F6C545]" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#F6C545] text-[#111111] flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9.5"
                    className="fill-[#FFFFFF] stroke-current"
                    strokeWidth="1.9"
                  />
                  <g transform="rotate(45 12 12)">
                    <path
                      d="M12 5.2L14.8 12H9.2L12 5.2Z"
                      fill="#F6C545"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 18.8L14.8 12H9.2L12 18.8Z"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </div>
              <h2 className="font-display text-2xl font-bold">Покажчик географії</h2>
              <p className="text-sm text-[#111111]/72 dark:text-[#FFFFFF]/72 leading-relaxed">
                Усі міста, області та літературні осередки — від будинку «Слово» в Харкові до
                Острозької академії та Тарасової гори в Каневі.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('geography')}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4 cursor-pointer w-fit"
              >
                <span>Досліджувати міста</span>
                <ArrowRight className="w-4 h-4 text-[#F6C545]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured books strip (5 columns) */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold">Вибране з бібліотеки</h2>
            <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-1">
              Твори, прив’язані до ключових літературних точок України.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="text-sm font-semibold underline underline-offset-4 decoration-[#F6C545] hover:opacity-80 cursor-pointer whitespace-nowrap"
          >
            Усі книги ({data.books.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {featuredBooks.map((book) => {
            const author = data.authors.find((a) => a.id === book.authorId);
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => onOpenBook(book.id)}
                className="group text-left flex flex-col gap-3 cursor-pointer"
              >
                <BookCover
                  title={book.title}
                  authorName={author?.fullName || ''}
                  year={book.year}
                  variant={book.coverVariant}
                  coverUrl={book.coverUrl}
                  className="w-full group-hover:-translate-y-1.5 group-hover:shadow-lg transition-all duration-300"
                />
                <span className="font-medium text-sm group-hover:underline underline-offset-4">
                  {book.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
