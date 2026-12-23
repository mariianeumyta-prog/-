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
import { GeographyFilters, InfoType, LiteraryData, Settlement } from '../types';
import { CityVisual } from '../components/EditorialVisuals';
import {
  UKRAINIAN_ALPHABET,
  buildGoogleSearchUrl,
  compareUk,
  defaultGeographyFilters,
  isInLetterRange,
} from '../utils/helpers';
import { AdminEntityMode } from '../components/Modals';

interface GeographyPageProps {
  data: LiteraryData;
  onOpenSettlement: (settlementId: string) => void;
  isAdmin: boolean;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

const ITEMS_PER_PAGE = 10;

export const GeographyPage: React.FC<GeographyPageProps> = ({
  data,
  onOpenSettlement,
  isAdmin,
  onOpenAdminEdit,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const [applied, setApplied] = useState<GeographyFilters>(defaultGeographyFilters());
  const [draft, setDraft] = useState<GeographyFilters>(defaultGeographyFilters());
  const [page, setPage] = useState(1);

  const oblasts = useMemo(
    () => Array.from(new Set(data.settlements.map((s) => s.oblast))).sort(compareUk),
    [data.settlements]
  );

  const genres = useMemo(
    () => Array.from(new Set(data.books.map((b) => b.genre))).sort(compareUk),
    [data.books]
  );

  const sortedAuthors = useMemo(
    () => [...data.authors].sort((a, b) => compareUk(a.lastName, b.lastName)),
    [data.authors]
  );

  const sortedSettlementNames = useMemo(
    () => [...data.settlements].sort((a, b) => compareUk(a.name, b.name)),
    [data.settlements]
  );

  const filteredSettlements = useMemo(() => {
    const f = applied;
    let list = [...data.settlements];

    if (f.alphaMode === 'range') {
      list = list.filter((s) => isInLetterRange(s.name, f.alphaRangeFrom, f.alphaRangeTo));
    }

    if (f.settlementMode === 'single' && f.selectedSettlement) {
      list = list.filter((s) => s.id === f.selectedSettlement);
    } else if (f.settlementMode === 'multi' && f.selectedSettlements.length > 0) {
      list = list.filter((s) => f.selectedSettlements.includes(s.id));
    }

    if (f.oblastMode === 'single' && f.selectedOblast) {
      list = list.filter((s) => s.oblast === f.selectedOblast);
    } else if (f.oblastMode === 'multi' && f.selectedOblasts.length > 0) {
      list = list.filter((s) => f.selectedOblasts.includes(s.oblast));
    }

    if (f.genreMode === 'single' && f.selectedGenre) {
      list = list.filter((s) =>
        data.books.some((b) => b.settlementId === s.id && b.genre === f.selectedGenre)
      );
    } else if (f.genreMode === 'multi' && f.selectedGenres.length > 0) {
      list = list.filter((s) =>
        data.books.some((b) => b.settlementId === s.id && f.selectedGenres.includes(b.genre))
      );
    }

    if (f.authorMode === 'specific' && f.selectedAuthorId) {
      list = list.filter((s) =>
        data.authors.some(
          (a) => a.id === f.selectedAuthorId && a.settlementIds.includes(s.id)
        )
      );
    }

    if (f.infoTypes.length > 0) {
      list = list.filter((s) => {
        const hasAuthor = data.authors.some((a) => a.settlementIds.includes(s.id));
        const hasBook = data.books.some((b) => b.settlementId === s.id);
        const hasLocation = data.locations.some((l) => l.settlementId === s.id);
        return f.infoTypes.every((t) => {
          if (t === 'author') return hasAuthor;
          if (t === 'book') return hasBook;
          if (t === 'location') return hasLocation;
          return true;
        });
      });
    }

    // Sorting
    if (f.authorMode === 'first-asc' || f.authorMode === 'last-asc') {
      list.sort((a, b) => {
        const auA = data.authors.find((au) => au.settlementIds.includes(a.id));
        const auB = data.authors.find((au) => au.settlementIds.includes(b.id));
        const keyA = f.authorMode === 'first-asc' ? auA?.firstName || '' : auA?.lastName || '';
        const keyB = f.authorMode === 'first-asc' ? auB?.firstName || '' : auB?.lastName || '';
        return compareUk(keyA, keyB);
      });
    } else if (f.alphaMode === 'desc') {
      list.sort((a, b) => compareUk(b.name, a.name));
    } else {
      list.sort((a, b) => compareUk(a.name, b.name));
    }

    return list;
  }, [data, applied]);

  const totalPages = Math.max(1, Math.ceil(filteredSettlements.length / ITEMS_PER_PAGE));
  const paginated = filteredSettlements.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const handleActivate = () => {
    setApplied(draft);
    setPage(1);
    setFilterOpen(false);
  };

  const handleReset = () => {
    const def = defaultGeographyFilters();
    setDraft(def);
    setApplied(def);
    setPage(1);
  };

  const toggleInfoType = (t: InfoType) => {
    setDraft((d) => ({
      ...d,
      infoTypes: d.infoTypes.includes(t)
        ? d.infoTypes.filter((x) => x !== t)
        : [...d.infoTypes, t],
    }));
  };

  const hasActiveFilters =
    applied.alphaMode !== 'asc' ||
    Boolean(applied.selectedSettlement) ||
    applied.selectedSettlements.length > 0 ||
    Boolean(applied.selectedOblast) ||
    applied.selectedOblasts.length > 0 ||
    Boolean(applied.selectedGenre) ||
    applied.selectedGenres.length > 0 ||
    applied.authorMode !== 'none' ||
    Boolean(applied.selectedAuthorId) ||
    applied.infoTypes.length > 0;

  const activeAuthorName = applied.selectedAuthorId
    ? data.authors.find((a) => a.id === applied.selectedAuthorId)?.fullName
    : '';

  const activeSettlementName = applied.selectedSettlement
    ? data.settlements.find((s) => s.id === applied.selectedSettlement)?.name
    : '';

  return (
    <div className="relative z-20 max-w-[1440px] mx-auto px-6 lg:px-10 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">Географія</h1>
          <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-2">
            Покажчик населених пунктів України, представлених на літературній карті ({filteredSettlements.length}).
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => onOpenAdminEdit({ type: 'settlement' })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Додати інформацію</span>
          </button>
        )}
      </div>

      {/* Filters toggle button */}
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
            {activeSettlementName && <span>Пункт: {activeSettlementName}</span>}
            {applied.selectedOblast && <span>Область: {applied.selectedOblast}</span>}
            {applied.selectedGenre && <span>Жанр: {applied.selectedGenre}</span>}
            {activeAuthorName && <span>Автор: {activeAuthorName}</span>}
            {applied.infoTypes.length > 0 && (
              <span>
                Тип:{' '}
                {applied.infoTypes
                  .map((t) => (t === 'author' ? 'Автор' : t === 'book' ? 'Книга' : 'Локація'))
                  .join(', ')}
              </span>
            )}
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

      <div className="relative flex flex-col lg:flex-row gap-8 items-start">
        <AnimatePresence>
          {filterOpen && (
            <motion.aside
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full lg:w-1/3 shrink-0 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#F8F7F3] dark:bg-[#181818] p-6 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h2 className="font-display text-xl font-bold">Фільтри географії</h2>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="p-1.5 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Алфавіт */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold">Порядок за алфавітом</h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="geo-alpha"
                      checked={draft.alphaMode === 'asc'}
                      onChange={() => setDraft((d) => ({ ...d, alphaMode: 'asc' }))}
                    />
                    <span>Від А до Я</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="geo-alpha"
                      checked={draft.alphaMode === 'desc'}
                      onChange={() => setDraft((d) => ({ ...d, alphaMode: 'desc' }))}
                    />
                    <span>Від Я до А</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="geo-alpha"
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
                      className="px-2 py-1.5 text-xs rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    >
                      {UKRAINIAN_ALPHABET.map((l) => (
                        <option key={l} value={l}>Від: {l}</option>
                      ))}
                    </select>
                    <select
                      value={draft.alphaRangeTo}
                      onChange={(e) => setDraft((d) => ({ ...d, alphaRangeTo: e.target.value }))}
                      className="px-2 py-1.5 text-xs rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                    >
                      {UKRAINIAN_ALPHABET.map((l) => (
                        <option key={l} value={l}>До: {l}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Населені пункти */}
              <div className="space-y-2 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Населені пункти</h3>
                  <ModeToggle
                    value={draft.settlementMode}
                    onChange={(m) => setDraft((d) => ({ ...d, settlementMode: m }))}
                  />
                </div>
                {draft.settlementMode === 'single' ? (
                  <select
                    value={draft.selectedSettlement}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedSettlement: e.target.value }))}
                    className="w-full px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Усі населені пункти</option>
                    {sortedSettlementNames.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="max-h-32 overflow-y-auto space-y-1 text-xs pr-1">
                    {sortedSettlementNames.map((s) => {
                      const checked = draft.selectedSettlements.includes(s.id);
                      return (
                        <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setDraft((d) => ({
                                ...d,
                                selectedSettlements: checked
                                  ? d.selectedSettlements.filter((x) => x !== s.id)
                                  : [...d.selectedSettlements, s.id],
                              }))
                            }
                          />
                          <span>{s.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* За областю */}
              <div className="space-y-2 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">За областю</h3>
                  <ModeToggle
                    value={draft.oblastMode}
                    onChange={(m) => setDraft((d) => ({ ...d, oblastMode: m }))}
                  />
                </div>
                {draft.oblastMode === 'single' ? (
                  <select
                    value={draft.selectedOblast}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedOblast: e.target.value }))}
                    className="w-full px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Усі області</option>
                    {oblasts.map((ob) => (
                      <option key={ob} value={ob}>{ob}</option>
                    ))}
                  </select>
                ) : (
                  <div className="max-h-32 overflow-y-auto space-y-1 text-xs pr-1">
                    {oblasts.map((ob) => {
                      const checked = draft.selectedOblasts.includes(ob);
                      return (
                        <label key={ob} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setDraft((d) => ({
                                ...d,
                                selectedOblasts: checked
                                  ? d.selectedOblasts.filter((x) => x !== ob)
                                  : [...d.selectedOblasts, ob],
                              }))
                            }
                          />
                          <span>{ob}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* За жанром */}
              <div className="space-y-2 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">За жанром</h3>
                  <ModeToggle
                    value={draft.genreMode}
                    onChange={(m) => setDraft((d) => ({ ...d, genreMode: m }))}
                  />
                </div>
                {draft.genreMode === 'single' ? (
                  <select
                    value={draft.selectedGenre}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedGenre: e.target.value }))}
                    className="w-full px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Усі жанри</option>
                    {genres.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                ) : (
                  <div className="max-h-32 overflow-y-auto space-y-1 text-xs pr-1">
                    {genres.map((g) => {
                      const checked = draft.selectedGenres.includes(g);
                      return (
                        <label key={g} className="flex items-center gap-2 cursor-pointer">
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

              {/* За автором */}
              <div className="space-y-2 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h3 className="text-sm font-bold">За автором</h3>
                <div className="flex flex-col gap-1 text-sm">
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
                        name="geo-author"
                        checked={draft.authorMode === val}
                        onChange={() => setDraft((d) => ({ ...d, authorMode: val }))}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {draft.authorMode === 'specific' && (
                  <select
                    value={draft.selectedAuthorId}
                    onChange={(e) => setDraft((d) => ({ ...d, selectedAuthorId: e.target.value }))}
                    className="w-full px-3 py-1.5 text-sm rounded border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#111111]"
                  >
                    <option value="">Оберіть автора...</option>
                    {sortedAuthors.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* За типом інформації */}
              <div className="space-y-2 pt-3 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <h3 className="text-sm font-bold">За типом інформації</h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  {(
                    [
                      ['author', 'Автор'],
                      ['book', 'Книга'],
                      ['location', 'Локація'],
                    ] as const
                  ).map(([id, label]) => (
                    <label key={id} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.infoTypes.includes(id)}
                        onChange={() => toggleInfoType(id)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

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
                  className="flex-1 py-2.5 rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 text-sm font-medium cursor-pointer"
                >
                  Скинути
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Right: 5x2 Grid */}
        <div className="flex-1 w-full">
          {paginated.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-[#111111]/20 dark:border-[#FFFFFF]/20 rounded-xl">
              <p className="text-base text-[#111111]/70 dark:text-[#FFFFFF]/70">
                Населених пунктів за заданими фільтрами не знайдено.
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
              className={`grid gap-x-5 gap-y-8 ${
                filterOpen
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
              }`}
            >
              {paginated.map((s, idx) => (
                <motion.button
                  key={s.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.03 }}
                  onClick={() => onOpenSettlement(s.id)}
                  className="group text-left flex flex-col gap-2.5 cursor-pointer"
                >
                  <CityVisual
                    variant={s.cityVisualVariant}
                    name={s.name}
                    oblast={s.oblast}
                    className="rounded-lg group-hover:-translate-y-1 group-hover:shadow-lg transition-all duration-300"
                  />
                  <span className="font-semibold text-sm group-hover:underline underline-offset-4 decoration-[#F6C545]">
                    {s.name}
                  </span>
                </motion.button>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 disabled:opacity-30 hover:bg-[#F6C545] hover:text-[#111111] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-mono-num font-semibold cursor-pointer ${
                    page === p
                      ? 'bg-[#F6C545] text-[#111111]'
                      : 'border border-[#111111]/15 dark:border-[#FFFFFF]/15'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 disabled:opacity-30 hover:bg-[#F6C545] hover:text-[#111111] cursor-pointer"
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

const ModeToggle: React.FC<{
  value: 'single' | 'multi';
  onChange: (val: 'single' | 'multi') => void;
}> = ({ value, onChange }) => (
  <div className="inline-flex rounded border border-[#111111]/15 dark:border-[#FFFFFF]/15 overflow-hidden text-[11px]">
    <button
      type="button"
      onClick={() => onChange('single')}
      className={`px-2 py-0.5 cursor-pointer ${
        value === 'single' ? 'bg-[#F6C545] text-[#111111] font-semibold' : ''
      }`}
    >
      Один
    </button>
    <button
      type="button"
      onClick={() => onChange('multi')}
      className={`px-2 py-0.5 cursor-pointer ${
        value === 'multi' ? 'bg-[#F6C545] text-[#111111] font-semibold' : ''
      }`}
    >
      Кілька
    </button>
  </div>
);

interface SettlementDetailPageProps {
  settlement: Settlement;
  data: LiteraryData;
  onBack: () => void;
  onOpenAuthorInLibrary: (authorId: string) => void;
  onOpenBookDetail: (bookId: string) => void;
  onFilterByGenre: (genre: string) => void;
  onShowOnMap: (settlementId: string) => void;
  isAdmin: boolean;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

export const SettlementDetailPage: React.FC<SettlementDetailPageProps> = ({
  settlement,
  data,
  onBack,
  onOpenAuthorInLibrary,
  onOpenBookDetail,
  onFilterByGenre,
  onShowOnMap,
  isAdmin,
  onOpenAdminEdit,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 180);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const authors = data.authors.filter((a) => a.settlementIds.includes(settlement.id));
  const books = data.books.filter((b) => b.settlementId === settlement.id);
  const locations = data.locations.filter((l) => l.settlementId === settlement.id);
  const genres = Array.from(new Set(books.map((b) => b.genre)));

  return (
    <div className="relative z-20 max-w-[1440px] mx-auto px-6 lg:px-10 py-10 min-h-[75vh]">
      <motion.button
        type="button"
        layout
        onClick={onBack}
        aria-label="Повернутися до географії"
        className={`inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF]/95 dark:bg-[#171717]/95 backdrop-blur-md shadow-md hover:bg-[#F6C545] hover:border-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer z-30 ${
          scrolled ? 'fixed bottom-6 left-6' : 'relative mb-8'
        }`}
      >
        <ArrowLeft className="w-5 h-5" />
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <CityVisual
            variant={settlement.cityVisualVariant}
            name={settlement.name}
            oblast={settlement.oblast}
            aspect="detail"
            className="rounded-xl shadow-lg"
          />
          <button
            type="button"
            onClick={() => onShowOnMap(settlement.id)}
            className="w-full py-2.5 rounded-lg bg-[#111111] text-[#FFFFFF] dark:bg-[#F6C545] dark:text-[#111111] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            Показати на інтерактивній карті
          </button>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-7 text-base">
          <div className="pb-5 border-b border-[#111111]/12 dark:border-[#FFFFFF]/12">
            <div className="flex flex-wrap items-start justify-between gap-4">
              {/* Settlement Name is an external link to web search per PDF p.6 */}
              <a
                href={buildGoogleSearchUrl(`${settlement.name} ${settlement.oblast}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-baseline gap-2.5"
              >
                <h1 className="font-display text-4xl sm:text-5xl font-bold group-hover:underline decoration-[#F6C545] underline-offset-8">
                  {settlement.name}
                </h1>
                <ExternalLink className="w-5 h-5 text-[#F6C545] shrink-0" />
              </a>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onOpenAdminEdit({ type: 'settlement', item: settlement })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-xs cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Редагувати інформацію</span>
                </button>
              )}
            </div>
            <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-2">
              {settlement.district}, {settlement.oblast}
            </p>
            <p className="text-base text-[#111111]/80 dark:text-[#FFFFFF]/80 mt-4 leading-relaxed max-w-2xl">
              {settlement.description}
            </p>
          </div>

          {/* Section headings strictly +4px larger than base 16px body (= 20px) */}
          <section>
            <h2 className="font-display font-bold text-[20px] mb-3">Автори</h2>
            {authors.length === 0 ? (
              <p className="text-sm text-[#111111]/55 dark:text-[#FFFFFF]/55">Інформація оновлюється.</p>
            ) : (
              <ul className="space-y-2">
                {authors.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => onOpenAuthorInLibrary(a.id)}
                      className="text-base font-medium underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
                    >
                      {a.fullName}
                    </button>
                    {a.years && (
                      <span className="ml-2 text-sm font-mono-num text-[#111111]/55 dark:text-[#FFFFFF]/55">
                        {a.years}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="pt-5 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
            <h2 className="font-display font-bold text-[20px] mb-3">Книги</h2>
            {books.length === 0 ? (
              <p className="text-sm text-[#111111]/55 dark:text-[#FFFFFF]/55">Інформація оновлюється.</p>
            ) : (
              <ul className="space-y-2">
                {books.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => onOpenBookDetail(b.id)}
                      className="text-base font-medium underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
                    >
                      «{b.title}»
                    </button>
                    <span className="ml-2 text-sm font-mono-num text-[#111111]/55 dark:text-[#FFFFFF]/55">
                      {b.year}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="pt-5 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
            <h2 className="font-display font-bold text-[20px] mb-3">Локації</h2>
            {locations.length === 0 ? (
              <p className="text-sm text-[#111111]/55 dark:text-[#FFFFFF]/55">Інформація оновлюється.</p>
            ) : (
              <ul className="space-y-4">
                {locations.map((loc) => (
                  <li key={loc.id}>
                    <a
                      href={buildGoogleSearchUrl(`${loc.name} ${settlement.name}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-base font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545]"
                    >
                      <span>{loc.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {loc.address && (
                      <span className="block text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55 mt-0.5">
                        {loc.address}
                      </span>
                    )}
                    <p className="text-sm text-[#111111]/78 dark:text-[#FFFFFF]/78 mt-1 leading-relaxed max-w-2xl">
                      {loc.description}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="pt-5 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
            <h2 className="font-display font-bold text-[20px] mb-3">
              Жанри книг, закріплені за населеним пунктом*
            </h2>
            {genres.length === 0 ? (
              <p className="text-sm text-[#111111]/55 dark:text-[#FFFFFF]/55">—</p>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-base">
                {genres.map((g, i) => (
                  <React.Fragment key={g}>
                    {i > 0 && <span aria-hidden="true" className="text-[#111111]/35 dark:text-[#FFFFFF]/35">·</span>}
                    <button
                      type="button"
                      onClick={() => onFilterByGenre(g)}
                      className="underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer"
                    >
                      {g}
                    </button>
                  </React.Fragment>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
