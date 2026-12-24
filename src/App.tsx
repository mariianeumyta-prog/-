import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check } from 'lucide-react';
import {
  Author,
  Book,
  LibraryFilters,
  LiteraryData,
  LiteraryLocation,
  PageId,
  SeasonId,
  Settlement,
  ThemeMode,
  UserSubmission,
} from './types';
import { INITIAL_LITERARY_DATA } from './data/initialData';
import {
  defaultLibraryFilters,
  detectCurrentSeason,
  safeLoadFromStorage,
  safeSaveToStorage,
} from './utils/helpers';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SiteWatermark } from './components/BrandLogo';
import { SeasonalBackdrop } from './components/SeasonalBackdrop';
import {
  AdminEditModal,
  AdminEntityMode,
  FeedbackModal,
  SubmissionFormModal,
} from './components/Modals';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { BookDetailPage, LibraryPage } from './pages/LibraryPage';
import { GeographyPage, SettlementDetailPage } from './pages/GeographyPage';
import {
  AboutPage,
  AdminPage,
  ContactsPage,
  SearchNotFoundPage,
} from './pages/AboutContactsAdmin';

const STORAGE_KEYS = {
  data: 'litmapa_data_v4',
  submissions: 'litmapa_submissions_v1',
  theme: 'litmapa_theme_v1',
  season: 'litmapa_season_v1',
  admin: 'litmapa_admin_v1',
};

export default function App() {
  const [data, setData] = useState<LiteraryData>(() =>
    safeLoadFromStorage<LiteraryData>(STORAGE_KEYS.data, INITIAL_LITERARY_DATA)
  );
  const [submissions, setSubmissions] = useState<UserSubmission[]>(() =>
    safeLoadFromStorage<UserSubmission[]>(STORAGE_KEYS.submissions, [])
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    safeLoadFromStorage<ThemeMode>(STORAGE_KEYS.theme, 'system')
  );
  const [season, setSeason] = useState<SeasonId>(() =>
    safeLoadFromStorage<SeasonId>(STORAGE_KEYS.season, detectCurrentSeason())
  );
  const [isAdmin, setIsAdmin] = useState<boolean>(() =>
    safeLoadFromStorage<boolean>(STORAGE_KEYS.admin, false)
  );

  // Navigation state
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [selectedMapSettlementId, setSelectedMapSettlementId] = useState<string | null>(null);
  const [mapHighlightQuery, setMapHighlightQuery] = useState<string>('');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activeSettlementId, setActiveSettlementId] = useState<string | null>(null);
  const [notFoundQuery, setNotFoundQuery] = useState<string>('');
  const [libraryFilters, setLibraryFilters] = useState<LibraryFilters>(defaultLibraryFilters());

  // Modals & toast
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{ open: boolean; kind: 'feedback' | 'problem' }>({
    open: false,
    kind: 'problem',
  });
  const [adminEditMode, setAdminEditMode] = useState<AdminEntityMode | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  // Persist changes
  useEffect(() => safeSaveToStorage(STORAGE_KEYS.data, data), [data]);
  useEffect(() => safeSaveToStorage(STORAGE_KEYS.submissions, submissions), [submissions]);
  useEffect(() => safeSaveToStorage(STORAGE_KEYS.theme, themeMode), [themeMode]);
  useEffect(() => safeSaveToStorage(STORAGE_KEYS.season, season), [season]);
  useEffect(() => safeSaveToStorage(STORAGE_KEYS.admin, isAdmin), [isAdmin]);

  // Apply Dark/Light/System theme to <html>
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const shouldDark =
        themeMode === 'dark' || (themeMode === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', shouldDark);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [themeMode]);

  const navigateTo = (page: PageId) => {
    if (page !== 'map') {
      setMapHighlightQuery('');
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Global search from HomePage
  const handleHomeSearch = (rawQuery: string) => {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return;

    // 1. Match settlement directly
    const matchedSettlement = data.settlements.find((s) =>
      s.name.toLowerCase().includes(q)
    );
    if (matchedSettlement) {
      setSelectedMapSettlementId(matchedSettlement.id);
      setMapHighlightQuery(rawQuery);
      navigateTo('map');
      return;
    }

    // 2. Match book -> go to book's settlement on Map
    const matchedBook = data.books.find((b) => b.title.toLowerCase().includes(q));
    if (matchedBook) {
      setSelectedMapSettlementId(matchedBook.settlementId);
      setMapHighlightQuery(rawQuery);
      navigateTo('map');
      return;
    }

    // 3. Match author -> go to author's primary settlement on Map
    const matchedAuthor = data.authors.find((a) =>
      a.fullName.toLowerCase().includes(q)
    );
    if (matchedAuthor && matchedAuthor.settlementIds[0]) {
      setSelectedMapSettlementId(matchedAuthor.settlementIds[0]);
      setMapHighlightQuery(rawQuery);
      navigateTo('map');
      return;
    }

    // 4. Match literary location
    const matchedLoc = data.locations.find((l) => l.name.toLowerCase().includes(q));
    if (matchedLoc) {
      setSelectedMapSettlementId(matchedLoc.settlementId);
      setMapHighlightQuery(rawQuery);
      navigateTo('map');
      return;
    }

    // Not found!
    setNotFoundQuery(rawQuery);
    navigateTo('search-not-found');
  };

  // Cross-links between pages
  const openBookDetail = (bookId: string) => {
    setActiveBookId(bookId);
    navigateTo('book-detail');
  };

  const openSettlementDetail = (settlementId: string) => {
    setActiveSettlementId(settlementId);
    navigateTo('settlement-detail');
  };

  const openSettlementOnMap = (settlementId: string) => {
    setSelectedMapSettlementId(settlementId);
    setMapHighlightQuery('');
    navigateTo('map');
  };

  const filterLibraryByAuthor = (authorId: string) => {
    setLibraryFilters({
      ...defaultLibraryFilters(),
      authorMode: 'specific',
      selectedAuthorId: authorId,
    });
    navigateTo('library');
  };

  const filterLibraryByYear = (year: number) => {
    setLibraryFilters({
      ...defaultLibraryFilters(),
      yearMode: 'exact',
      exactYear: String(year),
    });
    navigateTo('library');
  };

  const filterLibraryByPublisher = (publisher: string) => {
    setLibraryFilters({
      ...defaultLibraryFilters(),
      publisherFilter: publisher,
    });
    navigateTo('library');
  };

  const filterLibraryByGenre = (genre: string) => {
    setLibraryFilters({
      ...defaultLibraryFilters(),
      genreMode: 'single',
      selectedGenre: genre,
    });
    navigateTo('library');
  };

  // Submissions handler
  const handleAddSubmission = (
    payload: Omit<UserSubmission, 'id' | 'createdAt' | 'status'>
  ) => {
    const record: UserSubmission = {
      ...payload,
      id: `sub-${Date.now()}`,
      createdAt: new Date().toLocaleString('uk-UA'),
      status: 'new',
    };
    setSubmissions((prev) => [record, ...prev]);
    showToast('Повідомлення успішно надіслано.');
  };

  // Admin CRUD handlers
  const handleSaveBook = (book: Book) => {
    setData((prev) => {
      const exists = prev.books.some((b) => b.id === book.id);
      return {
        ...prev,
        books: exists
          ? prev.books.map((b) => (b.id === book.id ? book : b))
          : [book, ...prev.books],
      };
    });
    showToast('Книгу збережено.');
  };

  const handleSaveSettlement = (settlement: Settlement) => {
    setData((prev) => {
      const exists = prev.settlements.some((s) => s.id === settlement.id);
      return {
        ...prev,
        settlements: exists
          ? prev.settlements.map((s) => (s.id === settlement.id ? settlement : s))
          : [...prev.settlements, settlement],
      };
    });
    showToast('Населений пункт збережено.');
  };

  const handleSaveAuthor = (author: Author) => {
    setData((prev) => {
      const exists = prev.authors.some((a) => a.id === author.id);
      return {
        ...prev,
        authors: exists
          ? prev.authors.map((a) => (a.id === author.id ? author : a))
          : [...prev.authors, author],
      };
    });
    showToast('Автора збережено.');
  };

  const handleSaveLocation = (loc: LiteraryLocation) => {
    setData((prev) => {
      const exists = prev.locations.some((l) => l.id === loc.id);
      return {
        ...prev,
        locations: exists
          ? prev.locations.map((l) => (l.id === loc.id ? loc : l))
          : [...prev.locations, loc],
      };
    });
    showToast('Локацію збережено.');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ЛітМапа України',
          text: 'Інтерактивна літературно-географічна карта України',
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Посилання на сайт скопійовано.');
    } catch {
      showToast('Скопіюйте адресу сторінки з адресного рядка браузера.');
    }
  };

  const activeBook = data.books.find((b) => b.id === activeBookId) || data.books[0];
  const activeSettlement =
    data.settlements.find((s) => s.id === activeSettlementId) || data.settlements[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#111111] text-[#111111] dark:text-[#FFFFFF] transition-colors relative">
      {/* Seasonal Background */}
      <SeasonalBackdrop season={season} />

      {/* Subtle Anti-Crop Screenshot Watermark */}
      <SiteWatermark />

      {/* Header */}
      <Header
        currentPage={currentPage}
        onNavigate={navigateTo}
        themeMode={themeMode}
        onChangeTheme={setThemeMode}
        isAdmin={isAdmin}
      />

      {/* Main Page View */}
      <main className="flex-1 relative z-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={
              currentPage === 'book-detail'
                ? `book-${activeBookId}`
                : currentPage === 'settlement-detail'
                  ? `settlement-${activeSettlementId}`
                  : currentPage
            }
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'home' && (
              <HomePage
                data={data}
                onSearch={handleHomeSearch}
                onNavigate={navigateTo}
                onOpenBook={openBookDetail}
                onOpenSettlementOnMap={openSettlementOnMap}
              />
            )}

            {currentPage === 'search-not-found' && (
              <SearchNotFoundPage
                query={notFoundQuery}
                onOpenAddForm={() => setSubmissionModalOpen(true)}
                onGoHome={() => navigateTo('home')}
              />
            )}

            {currentPage === 'map' && (
              <MapPage
                data={data}
                selectedSettlementId={selectedMapSettlementId}
                highlightQuery={mapHighlightQuery}
                onSelectSettlement={setSelectedMapSettlementId}
                onOpenAuthorInLibrary={filterLibraryByAuthor}
                onOpenBookDetail={openBookDetail}
                onOpenSettlementDetail={openSettlementDetail}
                isAdmin={isAdmin}
                onOpenAdminEdit={setAdminEditMode}
              />
            )}

            {currentPage === 'library' && (
              <LibraryPage
                data={data}
                appliedFilters={libraryFilters}
                onApplyFilters={setLibraryFilters}
                onOpenBook={openBookDetail}
                isAdmin={isAdmin}
                onOpenAdminEdit={setAdminEditMode}
              />
            )}

            {currentPage === 'book-detail' && activeBook && (
              <BookDetailPage
                book={activeBook}
                data={data}
                onBack={() => navigateTo('library')}
                onFilterByAuthor={filterLibraryByAuthor}
                onFilterByYear={filterLibraryByYear}
                onFilterByPublisher={filterLibraryByPublisher}
                onFilterByGenre={filterLibraryByGenre}
                onOpenSettlement={openSettlementDetail}
                isAdmin={isAdmin}
                onOpenAdminEdit={setAdminEditMode}
              />
            )}

            {currentPage === 'geography' && (
              <GeographyPage
                data={data}
                onOpenSettlement={openSettlementDetail}
                isAdmin={isAdmin}
                onOpenAdminEdit={setAdminEditMode}
              />
            )}

            {currentPage === 'settlement-detail' && activeSettlement && (
              <SettlementDetailPage
                settlement={activeSettlement}
                data={data}
                onBack={() => navigateTo('geography')}
                onOpenAuthorInLibrary={filterLibraryByAuthor}
                onOpenBookDetail={openBookDetail}
                onFilterByGenre={filterLibraryByGenre}
                onShowOnMap={openSettlementOnMap}
                isAdmin={isAdmin}
                onOpenAdminEdit={setAdminEditMode}
              />
            )}

            {currentPage === 'about' && (
              <AboutPage season={season} onChangeSeason={setSeason} />
            )}

            {currentPage === 'contacts' && (
              <ContactsPage
                onOpenFeedback={() => setFeedbackModal({ open: true, kind: 'feedback' })}
              />
            )}

            {currentPage === 'admin' && (
              <AdminPage
                isAdmin={isAdmin}
                onLogin={() => {
                  setIsAdmin(true);
                  showToast('Ви увійшли в режим адміністратора.');
                }}
                onLogout={() => {
                  setIsAdmin(false);
                  showToast('Сеанс адміністратора завершено.');
                }}
                data={data}
                submissions={submissions}
                onMarkReviewed={(id) =>
                  setSubmissions((prev) =>
                    prev.map((s) => (s.id === id ? { ...s, status: 'reviewed' } : s))
                  )
                }
                onDeleteSubmission={(id) =>
                  setSubmissions((prev) => prev.filter((s) => s.id !== id))
                }
                onOpenAdminEdit={setAdminEditMode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigateTo}
        onShare={handleShare}
        season={season}
        onChangeSeason={setSeason}
        isAdmin={isAdmin}
      />

      {/* Fixed Bottom-Right «Повідомити про проблему» Button (ALL pages per PDF p.6) */}
      <button
        type="button"
        onClick={() => setFeedbackModal({ open: true, kind: 'problem' })}
        className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#111111] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#111111] text-xs font-semibold shadow-lg hover:bg-[#F6C545] hover:text-[#111111] dark:hover:bg-[#F6C545] dark:hover:text-[#111111] hover:border-[#F6C545] transition-all cursor-pointer"
      >
        <AlertTriangle className="w-3.5 h-3.5 text-[#F6C545] group-hover:text-[#111111]" />
        <span>Повідомити про проблему</span>
      </button>

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-18 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#111111] text-[#FFFFFF] dark:bg-[#F6C545] dark:text-[#111111] text-sm font-medium shadow-xl"
          >
            <Check className="w-4 h-4 text-[#F6C545] dark:text-[#111111]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <SubmissionFormModal
        isOpen={submissionModalOpen}
        initialQuery={notFoundQuery}
        onClose={() => setSubmissionModalOpen(false)}
        onGoHome={() => navigateTo('home')}
        onSubmit={handleAddSubmission}
      />

      <FeedbackModal
        isOpen={feedbackModal.open}
        kind={feedbackModal.kind}
        onClose={() => setFeedbackModal((prev) => ({ ...prev, open: false }))}
        onSubmit={handleAddSubmission}
      />

      <AdminEditModal
        mode={adminEditMode}
        settlements={data.settlements}
        authors={data.authors}
        onClose={() => setAdminEditMode(null)}
        onSaveBook={handleSaveBook}
        onSaveSettlement={handleSaveSettlement}
        onSaveAuthor={handleSaveAuthor}
        onSaveLocation={handleSaveLocation}
      />
    </div>
  );
}
