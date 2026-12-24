export type PageId =
  | 'home'
  | 'map'
  | 'library'
  | 'book-detail'
  | 'geography'
  | 'settlement-detail'
  | 'about'
  | 'contacts'
  | 'admin'
  | 'search-not-found';

export type ThemeMode = 'light' | 'dark' | 'system';

export type SeasonId = 'winter' | 'spring' | 'summer' | 'autumn';

export type InfoType = 'author' | 'book' | 'location';

export interface LiteraryLocation {
  id: string;
  name: string;
  description: string;
  address?: string;
  settlementId: string;
}

export interface Author {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  years?: string;
  bio: string;
  settlementIds: string[];
}

export interface Book {
  id: string;
  title: string;
  authorId: string;
  year: number;
  publisher: string;
  pages: number;
  genre: string;
  annotation: string;
  isbn: string;
  settlementId: string;
  coverVariant: number;
  coverUrl?: string;
}

export interface Settlement {
  id: string;
  name: string;
  district: string;
  oblast: string;
  oblastSvgId: string;
  x: number;
  y: number;
  labelOffsetX?: number;
  labelOffsetY?: number;
  description: string;
  cityVisualVariant: 'kyiv' | 'kharkiv' | 'lviv' | 'odesa' | 'poltava' | 'chernivtsi' | 'kaniv' | 'ostroh' | 'ivano-frankivsk' | 'lutsk' | 'vinnytsia' | 'dnipro' | 'chernihiv' | 'drohobych' | 'uzhhorod' | 'simferopol' | 'default';
}

export interface UserSubmission {
  id: string;
  kind: 'missing-info' | 'feedback' | 'problem';
  createdAt: string;
  email: string;
  message?: string;
  author?: string;
  bookTitle?: string;
  year?: string;
  publisher?: string;
  city?: string;
  location?: string;
  extraInfo?: string;
  status: 'new' | 'reviewed';
}

export type SortAlphaMode = 'asc' | 'desc' | 'range';
export type SortYearMode = 'none' | 'oldest' | 'newest' | 'exact' | 'range';
export type SortAuthorMode = 'none' | 'first-asc' | 'last-asc' | 'specific';

export interface LibraryFilters {
  alphaMode: SortAlphaMode;
  alphaRangeFrom: string;
  alphaRangeTo: string;
  yearMode: SortYearMode;
  exactYear: string;
  yearFrom: string;
  yearTo: string;
  genreMode: 'single' | 'multi';
  selectedGenre: string;
  selectedGenres: string[];
  authorMode: SortAuthorMode;
  selectedAuthorId: string;
  publisherFilter: string;
}

export interface GeographyFilters {
  alphaMode: SortAlphaMode;
  alphaRangeFrom: string;
  alphaRangeTo: string;
  settlementMode: 'single' | 'multi';
  selectedSettlement: string;
  selectedSettlements: string[];
  oblastMode: 'single' | 'multi';
  selectedOblast: string;
  selectedOblasts: string[];
  genreMode: 'single' | 'multi';
  selectedGenre: string;
  selectedGenres: string[];
  authorMode: SortAuthorMode;
  selectedAuthorId: string;
  infoTypes: InfoType[];
}

export interface LiteraryData {
  settlements: Settlement[];
  authors: Author[];
  books: Book[];
  locations: LiteraryLocation[];
}

export interface SearchHighlight {
  query: string;
  matchedAuthorId?: string;
  matchedBookId?: string;
  matchedSettlementId: string;
}
