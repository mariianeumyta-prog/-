import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  X,
  ArrowLeft,
  ExternalLink,
  Plus,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Book, LibraryFilters, LiteraryData } from '../types';
import { BookCover } from '../components/EditorialVisuals';
import {
  UKRAINIAN_ALPHABET,
  buildGoogleShoppingUrl,
  compareUk,
  defaultLibraryFilters,
  isInLetterRange,
} from '../utils/helpers';
import { AdminEntityMode } from '../components/Modals';

interface LibraryPageProps {
  data: LiteraryData;
  appliedFilters: LibraryFilters;
  onApplyFilters: (filters: LibraryFilters) => void;
  onOpenBook: (bookId: string) => void;
  isAdmin: boolean;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

const ITEMS_PER_PAGE = 10; // Exact 5x2 grid per PDF spec

export const LibraryPage: React.FC<LibraryPageProps> = ({
  data,
  appliedFilters,
  onApplyFilters,
  onOpenBook,
  isAdmin,
  onOpenAdminEdit,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState<LibraryFilters>(appliedFilters);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setDraft(appliedFilters);
    setPage(1);
  }, [appliedFilters]);

  const genres = useMemo(
    () => Array.from(new Set(data.books.map((b) => b.genre))).sort(compareUk),
    [data.books]
  );

  const sortedAuthors = useMemo(
    () => [...data.authors].sort((a, b) => compareUk(a.lastName, b.lastName)),
    [data.authors]
  );

  const filteredBooks = useMemo(() => {
    const f = appliedFilters;
    let list = [...data.books];

    // Alphabetical range filter
    if (f.alphaMode === 'range') {
      list = list.filter((b) => isInLetterRange(b.title, f.alphaRangeFrom, f.alphaRangeTo));
    }

    // Year filter
    if (f.yearMode === 'exact' && f.exactYear.trim()) {
      const y = Number(f.exactYear.trim());
      if (!Number.isNaN(y)) list = list.filter((b) => b.year === y);
    } else if (f.yearMode === 'range') {
      const from = f.yearFrom.trim() ? Number(f.yearFrom.trim()) : -Infinity;
      const to = f.yearTo.trim() ? Number(f.yearTo.trim()) : Infinity;
      list = list.filter((b) => b.year >= from && b.year <= to);
    }

    // Genre filter
    if (f.genreMode === 'single' && f.selectedGenre) {
      list = list.filter((b) => b.genre === f.selectedGenre);
    } else if (f.genreMode === 'multi' && f.selectedGenres.length > 0) {
      list = list.filter((b) => f.selectedGenres.includes(b.genre));
    }

    // Publisher filter (from clickable Book Detail link)
    if (f.publisherFilter) {
      list = list.filter((b) => b.publisher === f.publisherFilter);
    }

    // Author filter
    if (f.authorMode === 'specific' && f.selectedAuthorId) {
      list = list.filter((b) => b.authorId === f.selectedAuthorId);
    }

    // Sorting
    if (f.authorMode === 'first-asc') {
      list.sort((a, b) => {
        const aa = data.authors.find((au) => au.id === a.authorId);
        const bb = data.authors.find((au) => au.id === b.authorId);
        return compareUk(aa?.firstName || '', bb?.firstName || '');
      });
    } else if (f.authorMode === 'last-asc') {
      list.sort((a, b) => {
        const aa = data.authors.find((au) => au.id === a.authorId);
        const bb = data.authors.find((au) => au.id === b.authorId);
        return compareUk(aa?.lastName || '', bb?.lastName || '');
      });
    } else if (f.yearMode === 'oldest') {
      list.sort((a, b) => a.year - b.year);
    } else if (f.yearMode === 'newest') {
      list.sort((a, b) => b.year - a.year);
    } else if (f.alphaMode === 'desc') {
      list.sort((a, b) => compareUk(b.title, a.title));
    } else {
      list.sort((a, b) => compareUk(a.title, b.title));
    }

    return list;
  }, [data.books, data.authors, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / ITEMS_PER_PAGE));
  const paginatedBooks = filteredBooks.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const handleActivate = () => {
    onApplyFilters(draft);
    setPage(1);
    setFilterOpen(false);
  };

  const handleReset = () => {
    const def = defaultLibraryFilters();
    setDraft(def);
    onApplyFilters(def);
    setPage(1);
  };

  const hasActiveFilters =
    appliedFilters.alphaMode !== 'asc' ||
    appliedFilters.yearMode !== 'none' ||
    Boolean(appliedFilters.selectedGenre) ||
    appliedFilters.selectedGenres.length > 0 ||
    appliedFilters.authorMode !== 'none' ||
    Boolean(appliedFilters.selectedAuthorId) ||
    Boolean(appliedFilters.publisherFilter);

  const activeAuthorName = appliedFilters.selectedAuthorId
    ? data.authors.find((a) => a.id === appliedFilters.selectedAuthorId)?.fullName
    : '';

  return (
    <div className="relative z-20 max-w-[1440px] mx-auto px-6 lg:px-10 py-10">
      {/* Title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">Бібліотека</h1>
          <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-2">
            Повний перелік українських творів, прив’язаних до точок на карті ({filteredBooks.length}).
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => onOpenAdminEdit({ type: 'book' })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Додати інформацію</span>
          </button>
        )}
      </div>

      {/* Filters Button BETWEEN title and list (per PDF spec) */}
      <div className="mt-6 mb-8 flex flex-wrap items-center gap-3 pb-5 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
        <button
          type="button"
          onClick={() => setFilterOpen((o) => !o)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
            filterOpen || hasActiveFilters
              ? 'bg-[#F6C545] border-[#F6C545] text-[#111111]'
              : 'border-[#111111]/20 dark:border-[#FFFFFF]/20 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Фільтри</span>
        </button>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#111111]/70 dark:text-[#FFFFFF]/70">
            {activeAuthorName && <span>Автор: {activeAuthorName}</span>}
            {appliedFilters.publisherFilter && (
              <span>Видавництво: {appliedFilters.publisherFilter}</span>
            )}
            {appliedFilters.yearMode === 'exact' && appliedFilters.exactYear && (
              <span>Рік видання: {appliedFilters.exactYear}</span>
            )}
            {appliedFilters.selectedGenre && <span>Жанр: {appliedFilters.selectedGenre}</span>}
            <button
              type="button"
              onClick={handleReset}
              className="underline underline-offset-4 decoration-[#F6C545] font-semibold text-[#111111] dark:text-[#FFFFFF] cursor-pointer ml-1"
            >
              Скинути все
            </button>
          </div>
        )}
      </div>

      {/* Main layout with sliding LEFT 1/3 filter drawer */}
      <div className="relative flex flex-col lg:flex-row gap-8 items-start">
        <AnimatePresence>
          {filterOpen && (
            <motion.aside
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full lg:w-1/3 shrink-0 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#F8F7F3] dark:bg-[#181818] p-6 space-y-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h2 className="font-display text-xl font-bold">Налаштування фільтрів</h2>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  aria-label="Закрити фільтри"
                  className="p-1.5 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 1. Порядок за алфавітом */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold">Порядок за алфавітом</h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="lib-alpha"
                      checked={draft.alphaMode === 'asc'}
                      onChange={() => setDraft((d) => ({ ...d, alphaMode: 'asc' }))}
                    />
                    <span>Від А до Я</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="lib-alpha"
                      checked={draft.alphaMode === 'desc'}
                      onChange={() => setDraft((d) => ({ ...d, alphaMode: 'desc' }))}
                    />
                    <span>Від Я до А</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="lib-alpha"
                      checked={draft.alphaMode === 'range'}
                      onChange={() => setDraft((d) => ({ ...d, alphaMode: 'range' }))}
                    />
                    <span>Від вікна вибору до вікна вибору</span>
                  </label>
                </div>
                {draft.alphaMode === 'range' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <select
                      value={draft.alphaRangeFrom}
                      onChange={(e) => setDraft((d) => ({ ...d, alphaRangeFrom: e.target.value }))}
                      className="px-2.5 py-1.5 text-xs rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    >
                      {UKRAINIAN_ALPHABET.map((l) => (
                        <option key={l} value={l}>Від: {l}</option>
                      ))}
                    </select>
                    <select
                      value={draft.alphaRangeTo}
                      onChange={(e) => setDraft((d) => ({ ...d, alphaRangeTo: e.target.value }))}
                      className="px-2.5 py-1.5 text-xs rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    >
                      {UKRAINIAN_ALPHABET.map((l) => (
                        <option key={l} value={l}>До: {l}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* 2. За роком */}
              <div className="space-y-2 pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h3 className="text-sm font-bold">За роком</h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  {(
                    [
                      ['none', 'Не застосовувати'],
                      ['oldest', 'Від давнього до нового'],
                      ['newest', 'Від нового до давнього'],
                      ['exact', 'Обрати рік'],
                      ['range', 'Обрати проміжок років'],
                    ] as const
                  ).map(([val, label]) => (
                    <label key={val} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="lib-year"
                        checked={draft.yearMode === val}
                        onChange={() => setDraft((d) => ({ ...d, yearMode: val }))}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {draft.yearMode === 'exact' && (
                  <input
                    type="number"
                    placeholder="Напр. 1928"
                    value={draft.exactYear}
                    onChange={(e) => setDraft((d) => ({ ...d, exactYear: e.target.value }))}
                    className="w-full px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  />
                )}
                {draft.yearMode === 'range' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Від року"
                      value={draft.yearFrom}
                      onChange={(e) => setDraft((d) => ({ ...d, yearFrom: e.target.value }))}
                      className="px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    />
                    <input
                      type="number"
                      placeholder="До року"
                      value={draft.yearTo}
                      onChange={(e) => setDraft((d) => ({ ...d, yearTo: e.target.value }))}
                      className="px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    />
                  </div>
                )}
              </div>

              {/* 3. За жанром */}
              <div className="space-y-2 pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">За жанром</h3>
                  <div className="inline-flex rounded border border-[#111111]/15 dark:border-[#FFFFFF]/15 overflow-hidden text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, genreMode: 'single' }))}
                      className={`px-2 py-0.5 cursor-pointer ${
                        draft.genreMode === 'single' ? 'bg-[#F6C545] text-[#111111] font-semibold' : ''
                      }`}
                    >
                      Один
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, genreMode: 'multi' }))}
                      className={`px-2 py-0.5 cursor-pointer ${
                        draft.genreMode === 'multi' ? 'bg-[#F6C545] text-[#111111] font-semibold' : ''
                      }`}
                    >
                      Кілька
                    </button>
                  </div>
                </div>
                {draft.genreMode === 'single' ? (
                  <select
                    value={draft.selectedGenre}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedGenre: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Усі жанри</option>
                    {genres.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                ) : (
                  <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                    {genres.map((g) => {
                      const checked = draft.selectedGenres.includes(g);
                      return (
                        <label key={g} className="flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setDraft((d) => ({
                                ...d,
                                selectedGenres: checked
                                  ? d.selectedGenres.filter((x) => x !== g)
                                  : [...d.selectedGenres, g],
                              }))
                            }
                          />
                          <span>{g}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. За автором */}
              <div className="space-y-2 pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h3 className="text-sm font-bold">За автором</h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  {(
                    [
                      ['none', 'За замовчуванням'],
                      ['first-asc', 'Від А до Я імені'],
                      ['last-asc', 'Від А до Я прізвища'],
                      ['specific', 'Обрати конкретного автора'],
                    ] as const
                  ).map(([val, label]) => (
                    <label key={val} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="lib-author"
                        checked={draft.authorMode === val}
                        onChange={() =>
                          setDraft((d) => ({
                            ...d,
                            authorMode: val,
                            selectedAuthorId: val === 'specific' ? d.selectedAuthorId : '',
                          }))
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {draft.authorMode === 'specific' && (
                  <select
                    value={draft.selectedAuthorId}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedAuthorId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Оберіть автора...</option>
                    {sortedAuthors.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Action buttons: Активувати / Скинути */}
              <div className="pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleActivate}
                  className="flex-1 py-2.5 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] cursor-pointer"
                >
                  Активувати
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 text-sm font-medium hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
                >
                  Скинути
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Right: 5x2 Grid */}
        <div className="flex-1 w-full">
          {paginatedBooks.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#111111]/20 dark:border-[#FFFFFF]/20 rounded-xl">
              <p className="text-base text-[#111111]/70 dark:text-[#FFFFFF]/70">
                За вибраними фільтрами книг не знайдено.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 px-5 py-2 rounded-lg bg-[#F6C545] text-[#111111] text-sm font-semibold cursor-pointer"
              >
                Скинути фільтри
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-x-6 gap-y-10 ${
                filterOpen
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
              }`}
            >
              {paginatedBooks.map((book, idx) => {
                const author = data.authors.find((a) => a.id === book.authorId);
                return (
                  <motion.button
                    key={book.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.03 }}
                    onClick={() => onOpenBook(book.id)}
                    className="group text-left flex flex-col gap-3 cursor-pointer"
                  >
                    <BookCover
                      title={book.title}
                      authorName={author?.fullName || ''}
                      year={book.year}
                      variant={book.coverVariant}
                      coverUrl={book.coverUrl}
                      className="w-full group-hover:-translate-y-1.5 group-hover:shadow-xl transition-all duration-300"
                    />
                    <span className="font-semibold text-sm leading-snug group-hover:underline underline-offset-4 decoration-[#F6C545]">
                      {book.title}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Попередня сторінка"
                className="p-2 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 disabled:opacity-30 hover:bg-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-mono-num font-semibold transition-colors cursor-pointer ${
                    page === p
                      ? 'bg-[#F6C545] text-[#111111]'
                      : 'border border-[#111111]/15 dark:border-[#FFFFFF]/15 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Наступна сторінка"
                className="p-2 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 disabled:opacity-30 hover:bg-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BookDetailPageProps {
  book: Book;
  data: LiteraryData;
  onBack: () => void;
  onFilterByAuthor: (authorId: string) => void;
  onFilterByYear: (year: number) => void;
  onFilterByPublisher: (publisher: string) => void;
  onFilterByGenre: (genre: string) => void;
  onOpenSettlement: (settlementId: string) => void;
  isAdmin: boolean;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

export const BookDetailPage: React.FC<BookDetailPageProps> = ({
  book,
  data,
  onBack,
  onFilterByAuthor,
  onFilterByYear,
  onFilterByPublisher,
  onFilterByGenre,
  onOpenSettlement,
  isAdmin,
  onOpenAdminEdit,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 180);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const author = data.authors.find((a) => a.id === book.authorId);
  const settlement = data.settlements.find((s) => s.id === book.settlementId);

  return (
    <div className="relative z-20 max-w-[1440px] mx-auto px-6 lg:px-10 py-10 min-h-[75vh]">
      {/* Moving Back Arrow (top-left default -> moves to bottom-left on scroll per PDF spec) */}
      <motion.button
        type="button"
        layout
        onClick={onBack}
        aria-label="Повернутися до бібліотеки"
        title="Повернутися до бібліотеки"
        className={`inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF]/95 dark:bg-[#171717]/95 backdrop-blur-md shadow-md hover:bg-[#F6C545] hover:border-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer z-30 ${
          scrolled ? 'fixed bottom-6 left-6' : 'relative mb-8'
        }`}
      >
        <ArrowLeft className="w-5 h-5" />
      </motion.button>

      {/* PDF proportions: Left ~35-40% column (cover ~24-25% page width, 300-350px x 450-520px, 1:1.75 ratio) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5 flex items-center justify-center py-8 lg:py-14 bg-[#F8F7F3] dark:bg-[#181818] rounded-xl border border-[#111111]/10 dark:border-[#FFFFFF]/10">
          <div className="w-[260px] sm:w-[320px] xl:w-[340px]">
            <BookCover
              title={book.title}
              authorName={author?.fullName || ''}
              year={book.year}
              variant={book.coverVariant}
              coverUrl={book.coverUrl}
              size="detail"
              className="shadow-2xl"
            />
          </div>
        </div>

        {/* Right info column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#111111]/12 dark:border-[#FFFFFF]/12">
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">
              {book.title}
            </h1>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onOpenAdminEdit({ type: 'book', item: book })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-xs cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Редагувати інформацію</span>
              </button>
            )}
          </div>

          <dl className="divide-y divide-[#111111]/10 dark:divide-[#FFFFFF]/10 text-base">
            <DetailRow label="Автор*">
              <button
                type="button"
                onClick={() => onFilterByAuthor(book.authorId)}
                className="font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
              >
                {author?.fullName || 'Невідомо'}
              </button>
            </DetailRow>

            <DetailRow label="Рік видання*">
              <button
                type="button"
                onClick={() => onFilterByYear(book.year)}
                className="font-mono-num font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
              >
                {book.year}
              </button>
            </DetailRow>

            <DetailRow label="Видавництво*">
              <button
                type="button"
                onClick={() => onFilterByPublisher(book.publisher)}
                className="font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
              >
                {book.publisher}
              </button>
            </DetailRow>

            <DetailRow label="К-сть сторінок">
              <span className="font-mono-num">{book.pages}</span>
            </DetailRow>

            <DetailRow label="Жанр*">
              <button
                type="button"
                onClick={() => onFilterByGenre(book.genre)}
                className="font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
              >
                {book.genre}
              </button>
            </DetailRow>

            <DetailRow label="ISBN книги*">
              <a
                href={buildGoogleShoppingUrl(book.isbn)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-num font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545]"
              >
                <span>{book.isbn}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </DetailRow>

            <DetailRow label="Населений пункт*">
              {settlement ? (
                <button
                  type="button"
                  onClick={() => onOpenSettlement(settlement.id)}
                  className="font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
                >
                  {settlement.name} ({settlement.oblast})
                </button>
              ) : (
                <span>—</span>
              )}
            </DetailRow>
          </dl>

          <div className="pt-4">
            <h2 className="font-display text-2xl font-bold mb-3">Анотація</h2>
            <p className="text-base leading-relaxed text-[#111111]/80 dark:text-[#FFFFFF]/80 max-w-2xl">
              {book.annotation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailRow: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="py-3.5 grid grid-cols-12 gap-4 items-baseline">
    <dt className="col-span-5 sm:col-span-4 text-sm text-[#111111]/60 dark:text-[#FFFFFF]/60">
      {label}
    </dt>
    <dd className="col-span-7 sm:col-span-8">{children}</dd>
  </div>
);
