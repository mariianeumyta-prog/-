import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  X,
  RotateCcw,
  Pencil,
  ExternalLink,
  Check,
  Lock,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import ukraineMap from '@svg-maps/ukraine';
import { InfoType, LiteraryData, Settlement } from '../types';
import { CityVisual } from '../components/EditorialVisuals';
import { OBLAST_NAMES_UK } from '../data/initialData';
import { buildGoogleSearchUrl } from '../utils/helpers';
import { AdminEntityMode } from '../components/Modals';

interface MapPageProps {
  data: LiteraryData;
  selectedSettlementId: string | null;
  highlightQuery?: string;
  onSelectSettlement: (id: string | null) => void;
  onOpenAuthorInLibrary: (authorId: string) => void;
  onOpenBookDetail: (bookId: string) => void;
  onOpenSettlementDetail: (settlementId: string) => void;
  isAdmin: boolean;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

const INFO_TYPE_OPTIONS: { id: InfoType; label: string }[] = [
  { id: 'author', label: 'Автор' },
  { id: 'book', label: 'Книга' },
  { id: 'location', label: 'Локація' },
];

export const MapPage: React.FC<MapPageProps> = ({
  data,
  selectedSettlementId,
  highlightQuery,
  onSelectSettlement,
  onOpenAuthorInLibrary,
  onOpenBookDetail,
  onOpenSettlementDetail,
  isAdmin,
  onOpenAdminEdit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapAreaRef = useRef<HTMLDivElement>(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [hoveredOblast, setHoveredOblast] = useState<string | null>(null);
  const [hoveredSettlement, setHoveredSettlement] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Multi-select up to 2 info types per PDF concept:
  // Empty array = base state showing ALL settlements, labels show inactive gray "вибрано".
  // Click toggles an item; double-click locks it so user can pick a second item.
  const [activeTypes, setActiveTypes] = useState<InfoType[]>([]);
  const [lockedTypes, setLockedTypes] = useState<InfoType[]>([]);
  const [infoPanelOpen, setInfoPanelOpen] = useState(true);

  const handleTypeClick = (type: InfoType) => {
    setActiveTypes((prev) => {
      if (prev.includes(type)) {
        // Clicking the same item again removes it (unless locked? unlock on click as user expects toggle)
        setLockedTypes((l) => l.filter((t) => t !== type));
        return prev.filter((t) => t !== type);
      }
      // If nothing locked, single-click activates just that type;
      // if locked items exist, allow up to 2 total
      if (lockedTypes.length > 0) {
        const next = [...new Set([...lockedTypes, type])];
        return next.slice(0, 2);
      }
      if (prev.length >= 2) {
        return [prev[1], type];
      }
      return [...prev, type];
    });
  };

  const handleTypeDoubleClick = (type: InfoType) => {
    setLockedTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((t) => t !== type);
      }
      const next = [...prev, type].slice(0, 2);
      setActiveTypes((a) => [...new Set([...a, type])].slice(0, 2));
      return next;
    });
  };

  // Determine which settlements match active type filter
  const visibleSettlements = useMemo(() => {
    if (activeTypes.length === 0) return data.settlements;
    return data.settlements.filter((s) => {
      const hasAuthor = data.authors.some((a) => a.settlementIds.includes(s.id));
      const hasBook = data.books.some((b) => b.settlementId === s.id);
      const hasLocation = data.locations.some((l) => l.settlementId === s.id);
      return activeTypes.every((t) => {
        if (t === 'author') return hasAuthor;
        if (t === 'book') return hasBook;
        if (t === 'location') return hasLocation;
        return true;
      });
    });
  }, [activeTypes, data]);

  const selectedSettlement: Settlement | null = useMemo(
    () => data.settlements.find((s) => s.id === selectedSettlementId) || null,
    [selectedSettlementId, data.settlements]
  );

  const selectedDetails = useMemo(() => {
    if (!selectedSettlement) return null;
    return {
      authors: data.authors.filter((a) => a.settlementIds.includes(selectedSettlement.id)),
      books: data.books.filter((b) => b.settlementId === selectedSettlement.id),
      locations: data.locations.filter((l) => l.settlementId === selectedSettlement.id),
    };
  }, [selectedSettlement, data]);

  // Listen to native fullscreen exit
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen overlay when iframe blocks native Fullscreen API
      setIsFullscreen((prev) => !prev);
    }
  };

  // Mouse wheel zoom (non-passive native listener so the page never scrolls when hovering the map)
  useEffect(() => {
    const el = mapAreaRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.2 : -0.2;
      setZoom((z) => Math.max(0.8, Math.min(3.5, Number((z + delta).toFixed(2)))));
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  // Drag panning (LMB)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-map-node="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    setPan({
      x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const hasSelection = Boolean(selectedSettlement);

  return (
    <div
      ref={containerRef}
      className={`relative z-20 flex flex-col ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#FFFFFF] dark:bg-[#111111] h-screen w-screen'
          : 'max-w-[1440px] mx-auto px-6 lg:px-10 py-6'
      }`}
    >
      {/* Top heading bar (compact in fullscreen) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 ${
          isFullscreen ? 'px-6 py-3 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10' : 'mb-5'
        }`}
      >
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight">
            Карта України
          </h1>
          <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-0.5">
            {highlightQuery
              ? `Результат пошуку за запитом «${highlightQuery}»`
              : 'Натисніть на точку або назву населеного пункту, щоб переглянути авторів, книги та локації.'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAdminEdit({ type: 'settlement' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-xs hover:bg-[#e5b32e] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Додати інформацію</span>
            </button>
          </div>
        )}
      </div>

      {/* Main split workspace: Map (100% -> 2/3) + Info Panel (0% -> 1/3) */}
      <div
        className={`relative flex flex-col lg:flex-row overflow-hidden border border-[#111111]/15 dark:border-[#FFFFFF]/15 rounded-xl bg-[#F8F7F3] dark:bg-[#171717] ${
          isFullscreen ? 'flex-1 m-4 rounded-xl' : 'h-[calc(100vh-210px)] min-h-[560px] max-h-[760px]'
        }`}
      >
        {/* Left: Interactive Map (2/3 width when selected, full width otherwise) */}
        <motion.div
          ref={mapAreaRef}
          layout
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className={`relative h-full overflow-hidden select-none overscroll-contain ${
            hasSelection ? 'w-full lg:w-2/3' : 'w-full'
          } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Top-left vertical Type Selector Box */}
          <div
            data-map-node="true"
            className="absolute top-4 left-4 z-20 w-52 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF]/95 dark:bg-[#111111]/95 backdrop-blur-md shadow-md p-2.5"
          >
            <div
              className={`flex items-center justify-between gap-1 px-1 ${
                infoPanelOpen
                  ? 'pb-2 mb-1 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10'
                  : ''
              }`}
            >
              <span className="text-[11px] font-semibold text-[#111111]/70 dark:text-[#FFFFFF]/70 whitespace-nowrap">
                Тип інформації
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {infoPanelOpen && activeTypes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTypes([]);
                      setLockedTypes([]);
                    }}
                    className="text-[10px] underline text-[#111111]/55 dark:text-[#FFFFFF]/55 hover:text-[#111111] dark:hover:text-[#FFFFFF] cursor-pointer"
                  >
                    Усі
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setInfoPanelOpen((open) => !open);
                  }}
                  aria-expanded={infoPanelOpen}
                  aria-label={
                    infoPanelOpen
                      ? 'Згорнути блок Тип інформації'
                      : 'Розгорнути блок Тип інформації'
                  }
                  title={infoPanelOpen ? 'Згорнути' : 'Розгорнути'}
                  className="p-0.5 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 text-[#111111]/70 dark:text-[#FFFFFF]/70 hover:text-[#111111] dark:hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  {infoPanelOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {infoPanelOpen && (
              <>
                <div className="flex flex-col gap-1">
                  {INFO_TYPE_OPTIONS.map((opt) => {
                    const isBaseState = activeTypes.length === 0;
                    const isActive = activeTypes.includes(opt.id);
                    const isLocked = lockedTypes.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleTypeClick(opt.id)}
                        onDoubleClick={() => handleTypeDoubleClick(opt.id)}
                        title="Клік — вибрати / скинути. Подвійний клік — закріпити та обрати другий пункт."
                        className={`w-full px-2.5 py-2 rounded-md text-left text-[15px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#F6C545] text-[#111111] font-semibold'
                            : 'hover:bg-[#111111]/6 dark:hover:bg-[#FFFFFF]/8 text-[#111111] dark:text-[#FFFFFF]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isLocked ? (
                          <Lock className="w-3 h-3 opacity-80" />
                        ) : isActive ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : isBaseState ? (
                          <span className="text-[10px] text-[#111111]/40 dark:text-[#FFFFFF]/40 font-normal">
                            вибрано
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 px-1 text-[10px] leading-snug text-[#111111]/50 dark:text-[#FFFFFF]/50">
                  Можна обрати до 2 пунктів (подвійний клік — закріпити).
                </p>
              </>
            )}
          </div>

          {/* Hovered oblast caption */}
          {hoveredOblast && (
            <div className="pointer-events-none absolute top-4 right-4 z-20 px-3 py-1.5 rounded-md border border-[#111111]/12 dark:border-[#FFFFFF]/15 bg-[#FFFFFF]/90 dark:bg-[#111111]/90 text-xs font-medium shadow-sm">
              {OBLAST_NAMES_UK[hoveredOblast] || hoveredOblast}
            </div>
          )}

          {/* SVG Map Canvas */}
          <div
            className="w-full h-full flex items-center justify-center p-6 sm:p-10"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <svg
              viewBox={ukraineMap.viewBox}
              className="w-full h-full max-w-[1000px] max-h-[670px] overflow-visible"
              role="img"
              aria-label="Інтерактивна карта України з поділом на області"
            >
              {/* Oblasts */}
              {ukraineMap.locations.map((region) => {
                const isSelectedOblast = selectedSettlement?.oblastSvgId === region.id;
                const isHovered = hoveredOblast === region.id;
                return (
                  <path
                    key={region.id}
                    d={region.path}
                    onMouseEnter={() => setHoveredOblast(region.id)}
                    onMouseLeave={() => setHoveredOblast(null)}
                    className={`transition-colors duration-200 ${
                      isSelectedOblast
                        ? 'fill-[#F6C545]/30 stroke-[#111111] dark:stroke-[#F6C545]'
                        : isHovered
                          ? 'fill-[#F6C545]/16 stroke-[#111111]/65 dark:stroke-[#FFFFFF]/65'
                          : 'fill-[#FFFFFF] dark:fill-[#222222] stroke-[#111111]/45 dark:stroke-[#FFFFFF]/35'
                    }`}
                    strokeWidth={isSelectedOblast ? '1.8' : '1.15'}
                  />
                );
              })}

              {/* Settlement dots & labels */}
              {visibleSettlements.map((s) => {
                const isSelected = selectedSettlement?.id === s.id;
                const isHov = hoveredSettlement === s.id;
                const lx = s.x + (s.labelOffsetX ?? 0);
                const ly = s.y + (s.labelOffsetY ?? -14);

                return (
                  <g
                    key={s.id}
                    data-map-node="true"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredSettlement(s.id)}
                    onMouseLeave={() => setHoveredSettlement(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSettlement(s.id);
                    }}
                  >
                    {/* Pulse ring on active */}
                    {(isSelected || isHov) && (
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={isSelected ? 16 : 12}
                        className="fill-[#F6C545]/35"
                      />
                    )}
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r={isSelected ? 7.5 : isHov ? 6.8 : 5.5}
                      className={
                        isSelected
                          ? 'fill-[#111111] stroke-[#F6C545]'
                          : 'fill-[#F6C545] stroke-[#111111]'
                      }
                      strokeWidth={isSelected ? 2.5 : 1.7}
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      fontSize={isSelected ? 14 : 11.5}
                      fontWeight={isSelected || isHov ? 700 : 600}
                      className="font-sans fill-[#111111] dark:fill-[#FFFFFF] pointer-events-none"
                      style={{
                        paintOrder: 'stroke',
                        strokeWidth: 3.5,
                        stroke: 'var(--label-halo, rgba(255,255,255,0.92))',
                      }}
                    >
                      {s.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Bottom-left Zoom Scale Bar */}
          <div
            data-map-node="true"
            className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-3 py-2 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF]/95 dark:bg-[#111111]/95 backdrop-blur-md shadow-md"
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
              aria-label="Зменшити масштаб"
              className="p-1 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              type="range"
              min="0.8"
              max="3.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Шкала масштабування карти"
              className="w-24 accent-[#F6C545] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.25).toFixed(2))))}
              aria-label="Збільшити масштаб"
              className="p-1 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono-num w-10 text-right text-[#111111]/70 dark:text-[#FFFFFF]/70">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={resetView}
              title="Скинути масштаб та позицію"
              aria-label="Скинути масштаб"
              className="p-1 ml-0.5 rounded hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom-right Fullscreen Toggle */}
          <button
            data-map-node="true"
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Вийти з повноекранного режиму' : 'Повноекранний режим'}
            aria-label={isFullscreen ? 'Вийти з повноекранного режиму' : 'Повноекранний режим'}
            className="absolute bottom-4 right-4 z-20 p-2.5 rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF]/95 dark:bg-[#111111]/95 backdrop-blur-md shadow-md hover:bg-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </motion.div>

        {/* Right: 1/3 Info Panel */}
        <AnimatePresence>
          {selectedSettlement && selectedDetails && (
            <motion.aside
              key="map-info-panel"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full lg:w-1/3 shrink-0 h-full overflow-y-auto border-t lg:border-t-0 lg:border-l border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#141414] flex flex-col"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSettlement.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col flex-1"
                >
                  {/* Panel Header with Photo */}
                  <div className="relative">
                <CityVisual
                  variant={selectedSettlement.cityVisualVariant}
                  name={selectedSettlement.name}
                  oblast={selectedSettlement.oblast}
                  aspect="wide"
                  captionPosition="top-left"
                  className="border-0 border-b border-[#111111]/12 dark:border-[#FFFFFF]/12"
                />
                <button
                  type="button"
                  onClick={() => onSelectSettlement(null)}
                  aria-label="Закрити інформаційне вікно"
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#FFFFFF]/90 dark:bg-[#111111]/90 text-[#111111] dark:text-[#FFFFFF] hover:bg-[#F6C545] hover:text-[#111111] transition-colors cursor-pointer shadow-sm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 flex flex-col gap-6 flex-1">
                {/* Title & Region */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSettlementDetail(selectedSettlement.id)}
                      className="text-left group cursor-pointer"
                    >
                      <h2 className="font-display text-2xl font-bold group-hover:underline underline-offset-4">
                        {selectedSettlement.name}
                      </h2>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAdminEdit({ type: 'settlement', item: selectedSettlement })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#F6C545] text-[#111111] cursor-pointer shrink-0"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Редагувати</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#111111]/60 dark:text-[#FFFFFF]/60 mt-1">
                    {selectedSettlement.district} · {selectedSettlement.oblast}
                  </p>
                  <p className="text-sm text-[#111111]/75 dark:text-[#FFFFFF]/75 mt-3 leading-relaxed">
                    {selectedSettlement.description}
                  </p>
                </div>

                {/* STRICT PDF ORDER: 1. Автор, 2. Книга, 3. Локація */}
                {/* 1. Автори */}
                <section className="pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="font-display text-lg font-bold">Автор</h3>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onOpenAdminEdit({ type: 'author' })}
                        className="text-[11px] underline text-[#111111]/60 dark:text-[#FFFFFF]/60 cursor-pointer"
                      >
                        + додати
                      </button>
                    )}
                  </div>
                  {selectedDetails.authors.length === 0 ? (
                    <p className="text-xs text-[#111111]/50 dark:text-[#FFFFFF]/50">
                      Немає зареєстрованих авторів.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {selectedDetails.authors.map((a) => (
                        <li key={a.id}>
                          <button
                            type="button"
                            onClick={() => onOpenAuthorInLibrary(a.id)}
                            className="text-sm font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer text-left"
                          >
                            {a.fullName}
                          </button>
                          {a.years && (
                            <span className="ml-2 text-xs font-mono-num text-[#111111]/55 dark:text-[#FFFFFF]/55">
                              {a.years}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* 2. Книги */}
                <section className="pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="font-display text-lg font-bold">Книга</h3>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onOpenAdminEdit({ type: 'book' })}
                        className="text-[11px] underline text-[#111111]/60 dark:text-[#FFFFFF]/60 cursor-pointer"
                      >
                        + додати
                      </button>
                    )}
                  </div>
                  {selectedDetails.books.length === 0 ? (
                    <p className="text-xs text-[#111111]/50 dark:text-[#FFFFFF]/50">
                      Немає зареєстрованих книг.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {selectedDetails.books.map((b) => {
                        const au = data.authors.find((a) => a.id === b.authorId);
                        return (
                          <li key={b.id} className="flex flex-col">
                            <button
                              type="button"
                              onClick={() => onOpenBookDetail(b.id)}
                              className="text-sm font-semibold text-left underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] cursor-pointer w-fit"
                            >
                              «{b.title}»
                            </button>
                            <span className="text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55">
                              {au?.fullName} · {b.year}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                {/* 3. Локації */}
                <section className="pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="font-display text-lg font-bold">Локація</h3>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAdminEdit({
                            type: 'location',
                            defaultSettlementId: selectedSettlement.id,
                          })
                        }
                        className="text-[11px] underline text-[#111111]/60 dark:text-[#FFFFFF]/60 cursor-pointer"
                      >
                        + додати
                      </button>
                    )}
                  </div>
                  {selectedDetails.locations.length === 0 ? (
                    <p className="text-xs text-[#111111]/50 dark:text-[#FFFFFF]/50">
                      Немає зареєстрованих локацій.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {selectedDetails.locations.map((loc) => (
                        <li key={loc.id} className="space-y-0.5">
                          <a
                            href={buildGoogleSearchUrl(`${loc.name} ${selectedSettlement.name}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm font-semibold hover:text-[#b8890b] dark:hover:text-[#F6C545] underline decoration-[#F6C545] underline-offset-4"
                          >
                            <span>{loc.name}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <p className="text-xs text-[#111111]/68 dark:text-[#FFFFFF]/68 leading-relaxed">
                            {loc.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Link to Geography Detail Page */}
                <button
                  type="button"
                  onClick={() => onOpenSettlementDetail(selectedSettlement.id)}
                  className="mt-auto pt-3 w-full py-2.5 rounded-lg bg-[#111111] text-[#FFFFFF] dark:bg-[#F6C545] dark:text-[#111111] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Повна сторінка міста в «Географії»
                </button>
              </div>
                </motion.div>
              </AnimatePresence>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Inline dark-mode SVG text halo styling via CSS var */}
      <style>{`
        :root { --label-halo: rgba(255, 255, 255, 0.92); }
        html.dark { --label-halo: rgba(17, 17, 17, 0.9); }
      `}</style>
    </div>
  );
};
