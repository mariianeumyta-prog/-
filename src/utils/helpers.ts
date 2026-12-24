import { Book, GeographyFilters, LibraryFilters, SeasonId } from '../types';

export const UKRAINIAN_ALPHABET = [
  'А', 'Б', 'В', 'Г', 'Ґ', 'Д', 'Е', 'Є', 'Ж', 'З',
  'И', 'І', 'Ї', 'Й', 'К', 'Л', 'М', 'Н', 'О', 'П',
  'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ',
  'Ю', 'Я',
];

export const compareUk = (a: string, b: string): number =>
  a.localeCompare(b, 'uk', { sensitivity: 'base' });

export const pluralUk = (n: number, one: string, few: string, many: string): string => {
  const abs = Math.abs(n) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
};

export const parseBookGenres = (genreString: string): string[] =>
  genreString
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);

export const normalizeGenreKey = (genre: string): string =>
  genre.trim().toLocaleLowerCase('uk');

export const capitalizeGenre = (genre: string): string => {
  const trimmed = genre.trim();
  if (!trimmed) return '';
  return trimmed[0].toLocaleUpperCase('uk') + trimmed.slice(1);
};

export const getUniqueGenres = (books: Book[]): string[] => {
  const seen = new Map<string, string>();
  for (const book of books) {
    for (const raw of parseBookGenres(book.genre)) {
      const key = normalizeGenreKey(raw);
      if (!seen.has(key)) {
        seen.set(key, capitalizeGenre(raw));
      }
    }
  }
  return Array.from(seen.values()).sort(compareUk);
};

export const bookHasGenre = (book: Book, targetGenre: string): boolean => {
  const targetKey = normalizeGenreKey(targetGenre);
  if (!targetKey) return true;
  return parseBookGenres(book.genre).some((g) => normalizeGenreKey(g) === targetKey);
};

export const bookHasAnyGenre = (book: Book, targetGenres: string[]): boolean => {
  if (targetGenres.length === 0) return true;
  const targetKeys = new Set(targetGenres.map(normalizeGenreKey));
  return parseBookGenres(book.genre).some((g) => targetKeys.has(normalizeGenreKey(g)));
};

export const getInitialLetter = (text: string): string => {
  const cleaned = text.trim().replace(/^[«"'„(]+/, '');
  return cleaned ? cleaned[0].toLocaleUpperCase('uk') : 'А';
};

export const isInLetterRange = (text: string, from: string, to: string): boolean => {
  if (!from && !to) return true;
  const letter = getInitialLetter(text);
  const start = from || 'А';
  const end = to || 'Я';
  const lo = compareUk(start, end) <= 0 ? start : end;
  const hi = compareUk(start, end) <= 0 ? end : start;
  return compareUk(letter, lo) >= 0 && compareUk(letter, hi) <= 0;
};

/**
 * Blocks Russian email domains per the project concept requirement.
 */
const BLOCKED_DOMAINS = [
  '.ru',
  '.рф',
  '.su',
  '.xn--p1ai',
  'yandex.',
  'ya.ru',
  'mail.ru',
  'bk.ru',
  'inbox.ru',
  'list.ru',
  'internet.ru',
  'rambler.ru',
  'vk.com',
];

export const validateUserEmail = (email: string): { valid: boolean; error?: string } => {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Будь ласка, введіть електронну адресу.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Некоректний формат електронної адреси.' };
  }
  const domain = trimmed.split('@')[1] ?? '';
  const isBlocked = BLOCKED_DOMAINS.some(
    (blocked) =>
      domain.endsWith(blocked) ||
      (blocked.endsWith('.') && domain.includes(blocked))
  );
  if (isBlocked) {
    return {
      valid: false,
      error: 'Доступ із російських електронних доменів заборонено.',
    };
  }
  return { valid: true };
};

export const detectCurrentSeason = (): SeasonId => {
  const month = new Date().getMonth(); // 0-11
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
};

export const SEASON_LABELS: Record<SeasonId, string> = {
  winter: 'Зима',
  spring: 'Весна',
  summer: 'Літо',
  autumn: 'Осінь',
};

export const buildGoogleSearchUrl = (query: string): string => {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
};

export const buildGoogleIsbnSearchUrl = (isbn: string): string => {
  return buildGoogleSearchUrl(`ISBN ${isbn}`);
};

export const defaultLibraryFilters = (): LibraryFilters => ({
  alphaMode: 'asc',
  alphaRangeFrom: 'А',
  alphaRangeTo: 'Я',
  yearMode: 'none',
  exactYear: '',
  yearFrom: '',
  yearTo: '',
  genreMode: 'single',
  selectedGenre: '',
  selectedGenres: [],
  authorMode: 'none',
  selectedAuthorId: '',
  publisherFilter: '',
});

export const defaultGeographyFilters = (): GeographyFilters => ({
  alphaMode: 'asc',
  alphaRangeFrom: 'А',
  alphaRangeTo: 'Я',
  settlementMode: 'single',
  selectedSettlement: '',
  selectedSettlements: [],
  oblastMode: 'single',
  selectedOblast: '',
  selectedOblasts: [],
  genreMode: 'single',
  selectedGenre: '',
  selectedGenres: [],
  authorMode: 'none',
  selectedAuthorId: '',
  infoTypes: [],
});

export const safeLoadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const safeSaveToStorage = <T>(key: string, value: T): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};
