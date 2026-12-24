import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { Author, Book, LiteraryLocation, Settlement, UserSubmission } from '../types';
import { validateUserEmail } from '../utils/helpers';
import { OBLAST_NAMES_UK } from '../data/initialData';

interface SubmissionFormModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onGoHome: () => void;
  onSubmit: (submission: Omit<UserSubmission, 'id' | 'createdAt' | 'status'>) => void;
}

export const SubmissionFormModal: React.FC<SubmissionFormModalProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  onGoHome,
  onSubmit,
}) => {
  const [author, setAuthor] = useState('');
  const [bookTitle, setBookTitle] = useState(initialQuery);
  const [year, setYear] = useState('');
  const [publisher, setPublisher] = useState('');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [extraInfo, setExtraInfo] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSent(false);
      setError('');
      setBookTitle(initialQuery);
    }
  }, [isOpen, initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !bookTitle.trim() || !city.trim() || !email.trim()) {
      setError('Будь ласка, заповніть усі обов’язкові поля, позначені зірочкою (*).');
      return;
    }
    const check = validateUserEmail(email);
    if (!check.valid) {
      setError(check.error || 'Некоректна електронна адреса.');
      return;
    }
    setError('');
    onSubmit({
      kind: 'missing-info',
      author: author.trim(),
      bookTitle: bookTitle.trim(),
      year: year.trim(),
      publisher: publisher.trim(),
      city: city.trim(),
      location: location.trim(),
      extraInfo: extraInfo.trim(),
      email: email.trim(),
    });
    setSent(true);
    setAuthor('');
    setBookTitle('');
    setYear('');
    setPublisher('');
    setCity('');
    setLocation('');
    setExtraInfo('');
    setEmail('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#171717] text-[#111111] dark:text-[#FFFFFF] shadow-2xl p-6 sm:p-8"
          >
            {sent ? (
              <div className="py-10 text-center flex flex-col items-center gap-5">
                <div className="w-14 h-14 rounded-full bg-[#F6C545] text-[#111111] flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h2 className="font-display text-3xl font-bold">Дякуємо.</h2>
                  <p className="text-base text-[#111111]/75 dark:text-[#FFFFFF]/75">
                    Незабаром ця інформація з’явиться на сайті. Запис також надіслано на
                    електронну адресу підтримки.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoHome();
                  }}
                  className="mt-2 px-6 py-2.5 rounded-lg bg-[#111111] text-[#FFFFFF] dark:bg-[#F6C545] dark:text-[#111111] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Перейти на головну
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      Додати інформацію на сайт
                    </h2>
                    <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-1">
                      Пункти із зірочкою (*) є обов’язковими для заповнення.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрити форму"
                    className="p-2 rounded-lg hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Автор*" value={author} onChange={setAuthor} placeholder="Напр. Сергій Жадан" required />
                    <Field label="Назва книги*" value={bookTitle} onChange={setBookTitle} placeholder="Напр. Інтернат" required />
                    <Field label="Рік видання" value={year} onChange={setYear} placeholder="Напр. 2017" />
                    <Field label="Видавництво" value={publisher} onChange={setPublisher} placeholder="Напр. Meridian Czernowitz" />
                    <Field label="Місто*" value={city} onChange={setCity} placeholder="Напр. Харків" required />
                    <Field label="Локація" value={location} onChange={setLocation} placeholder="Напр. Будинок «Слово»" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Додаткова інформація</label>
                    <textarea
                      rows={3}
                      value={extraInfo}
                      onChange={(e) => setExtraInfo(e.target.value)}
                      placeholder="Короткий опис зв’язку твору, автора або локації з населеним пунктом..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Електронна адреса користувача*
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@domain.ua"
                      required
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545] transition-colors"
                    />
                    <p className="text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55 mt-1">
                      Щоб ми могли зв’язатися з вами для уточнення інформації чи повідомити,
                      коли додамо запис на сайт.
                    </p>
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 text-sm text-[#b91c1c] dark:text-[#fca5a5] p-3 rounded-lg border border-[#b91c1c]/30 bg-[#b91c1c]/5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 text-sm font-medium rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 transition-colors cursor-pointer"
                    >
                      Скасувати
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#F6C545] text-[#111111] hover:bg-[#e5b32e] transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Надіслати</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface FeedbackModalProps {
  isOpen: boolean;
  kind: 'feedback' | 'problem';
  onClose: () => void;
  onSubmit: (submission: Omit<UserSubmission, 'id' | 'createdAt' | 'status'>) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  kind,
  onClose,
  onSubmit,
}) => {
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMessage('');
      setEmail('');
      setError('');
      setSent(false);
    }
  }, [isOpen, kind]);

  const title = kind === 'problem' ? 'Повідомити про проблему' : 'Залишити відгук';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !email.trim()) {
      setError('Обидва поля є обов’язковими для заповнення.');
      return;
    }
    const check = validateUserEmail(email);
    if (!check.valid) {
      setError(check.error || 'Некоректна електронна адреса.');
      return;
    }
    setError('');
    onSubmit({
      kind,
      message: message.trim(),
      email: email.trim(),
    });
    setSent(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#171717] text-[#111111] dark:text-[#FFFFFF] shadow-2xl p-6 sm:p-8"
          >
            {sent ? (
              <div className="py-8 text-center flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#F6C545] text-[#111111] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold">Дякуємо!</h3>
                <p className="text-sm text-[#111111]/70 dark:text-[#FFFFFF]/70 max-w-sm">
                  Ваше повідомлення отримано та передано адміністраторам сайту.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-5 py-2 rounded-lg bg-[#111111] text-[#FFFFFF] dark:bg-[#F6C545] dark:text-[#111111] text-sm font-semibold cursor-pointer"
                >
                  Закрити
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
                  <h2 className="font-display text-2xl font-bold">{title}</h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрити"
                    className="p-1.5 rounded-lg hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Повідомлення*
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      placeholder={
                        kind === 'problem'
                          ? 'Опишіть, яку неточність або технічну проблему ви помітили...'
                          : 'Поділіться вашими враженнями та пропозиціями...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Електронна адреса користувача*
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="example@domain.ua"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545]"
                    />
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 text-sm text-[#b91c1c] dark:text-[#fca5a5] p-3 rounded-lg border border-[#b91c1c]/30 bg-[#b91c1c]/5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-sm rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 cursor-pointer"
                    >
                      Скасувати
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg bg-[#F6C545] text-[#111111] hover:bg-[#e5b32e] cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Надіслати</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export type AdminEntityMode =
  | { type: 'book'; item?: Book }
  | { type: 'settlement'; item?: Settlement }
  | { type: 'author'; item?: Author }
  | { type: 'location'; item?: LiteraryLocation; defaultSettlementId?: string };

interface AdminEditModalProps {
  mode: AdminEntityMode | null;
  settlements: Settlement[];
  authors: Author[];
  onClose: () => void;
  onSaveBook: (book: Book) => void;
  onSaveSettlement: (settlement: Settlement) => void;
  onSaveAuthor: (author: Author) => void;
  onSaveLocation: (loc: LiteraryLocation) => void;
}

export const AdminEditModal: React.FC<AdminEditModalProps> = ({
  mode,
  settlements,
  authors,
  onClose,
  onSaveBook,
  onSaveSettlement,
  onSaveAuthor,
  onSaveLocation,
}) => {
  const [title, setTitle] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [year, setYear] = useState('2024');
  const [publisher, setPublisher] = useState('');
  const [pages, setPages] = useState('256');
  const [genre, setGenre] = useState('');
  const [annotation, setAnnotation] = useState('');
  const [isbn, setIsbn] = useState('');
  const [settlementId, setSettlementId] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

  // Settlement fields
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
  const [oblastSvgId, setOblastSvgId] = useState('kyiv-city');
  const [description, setDescription] = useState('');
  const [coordX, setCoordX] = useState('465');
  const [coordY, setCoordY] = useState('181');

  // Author fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [years, setYears] = useState('');
  const [bio, setBio] = useState('');
  const [authorSettlements, setAuthorSettlements] = useState<string[]>([]);

  // Location fields
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!mode) return;
    if (mode.type === 'book') {
      const b = mode.item;
      setTitle(b?.title || '');
      setAuthorId(b?.authorId || authors[0]?.id || '');
      setYear(String(b?.year || 2024));
      setPublisher(b?.publisher || '');
      setPages(String(b?.pages || 256));
      setGenre(b?.genre || '');
      setAnnotation(b?.annotation || '');
      setIsbn(b?.isbn || '');
      setSettlementId(b?.settlementId || settlements[0]?.id || '');
      setCoverUrl(b?.coverUrl || '');
    } else if (mode.type === 'settlement') {
      const s = mode.item;
      setName(s?.name || '');
      setDistrict(s?.district || '');
      setOblastSvgId(s?.oblastSvgId || 'kyiv-city');
      setDescription(s?.description || '');
      setCoordX(String(s?.x || 500));
      setCoordY(String(s?.y || 260));
    } else if (mode.type === 'author') {
      const a = mode.item;
      setFirstName(a?.firstName || '');
      setLastName(a?.lastName || '');
      setYears(a?.years || '');
      setBio(a?.bio || '');
      setAuthorSettlements(a?.settlementIds || [settlements[0]?.id].filter(Boolean));
    } else if (mode.type === 'location') {
      const l = mode.item;
      setName(l?.name || '');
      setDescription(l?.description || '');
      setAddress(l?.address || '');
      setSettlementId(l?.settlementId || mode.defaultSettlementId || settlements[0]?.id || '');
    }
  }, [mode, settlements, authors]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mode) return;

    if (mode.type === 'book') {
      if (!title.trim()) return;
      onSaveBook({
        id: mode.item?.id || `b-${Date.now()}`,
        title: title.trim(),
        authorId,
        year: Number(year) || 2024,
        publisher: publisher.trim() || 'Не вказано',
        pages: Number(pages) || 200,
        genre: genre.trim() || 'Сучасна проза',
        annotation: annotation.trim(),
        isbn: isbn.trim() || '978-617-000-000-0',
        settlementId,
        coverVariant: mode.item?.coverVariant ?? Math.floor(Math.random() * 15),
        coverUrl: coverUrl.trim() || undefined,
      });
    } else if (mode.type === 'settlement') {
      if (!name.trim()) return;
      onSaveSettlement({
        id: mode.item?.id || `s-${Date.now()}`,
        name: name.trim(),
        district: district.trim() || `${name.trim()} район`,
        oblast: OBLAST_NAMES_UK[oblastSvgId] || 'Україна',
        oblastSvgId,
        x: Math.max(20, Math.min(980, Number(coordX) || 500)),
        y: Math.max(20, Math.min(650, Number(coordY) || 260)),
        description: description.trim(),
        cityVisualVariant: mode.item?.cityVisualVariant || 'default',
      });
    } else if (mode.type === 'author') {
      if (!firstName.trim() && !lastName.trim()) return;
      const fn = firstName.trim();
      const ln = lastName.trim();
      onSaveAuthor({
        id: mode.item?.id || `a-${Date.now()}`,
        firstName: fn,
        lastName: ln,
        fullName: `${fn} ${ln}`.trim(),
        years: years.trim(),
        bio: bio.trim(),
        settlementIds: authorSettlements.length ? authorSettlements : [settlements[0]?.id].filter(Boolean),
      });
    } else if (mode.type === 'location') {
      if (!name.trim()) return;
      onSaveLocation({
        id: mode.item?.id || `l-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        address: address.trim(),
        settlementId,
      });
    }
    onClose();
  };

  const titleLabel =
    mode?.type === 'book'
      ? mode.item ? 'Редагувати книгу' : 'Додати книгу'
      : mode?.type === 'settlement'
        ? mode.item ? 'Редагувати населений пункт' : 'Додати населений пункт'
        : mode?.type === 'author'
          ? mode.item ? 'Редагувати автора' : 'Додати автора'
          : mode?.item ? 'Редагувати локацію' : 'Додати локацію';

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#171717] text-[#111111] dark:text-[#FFFFFF] shadow-2xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#111111]/10 dark:border-[#FFFFFF]/10">
              <h2 className="font-display text-2xl font-bold">{titleLabel}</h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[#111111]/8 dark:hover:bg-[#FFFFFF]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {mode.type === 'book' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Назва книги*" value={title} onChange={setTitle} required />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Автор*</label>
                      <select
                        value={authorId}
                        onChange={(e) => setAuthorId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#171717]"
                      >
                        {authors.map((a) => (
                          <option key={a.id} value={a.id}>{a.fullName}</option>
                        ))}
                      </select>
                    </div>
                    <Field label="Рік видання" value={year} onChange={setYear} />
                    <Field label="Видавництво" value={publisher} onChange={setPublisher} />
                    <Field label="К-сть сторінок" value={pages} onChange={setPages} />
                    <Field label="Жанр" value={genre} onChange={setGenre} />
                    <Field label="ISBN книги" value={isbn} onChange={setIsbn} />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Населений пункт</label>
                      <select
                        value={settlementId}
                        onChange={(e) => setSettlementId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#171717]"
                      >
                        {settlements.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Field
                    label="URL обкладинки (необов’язково)"
                    value={coverUrl}
                    onChange={setCoverUrl}
                    placeholder="https://... або /assets/covers/..."
                  />
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Анотація</label>
                    <textarea
                      rows={4}
                      value={annotation}
                      onChange={(e) => setAnnotation(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent"
                    />
                  </div>
                </>
              )}

              {mode.type === 'settlement' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Назва населеного пункту*" value={name} onChange={setName} required />
                    <Field label="Район" value={district} onChange={setDistrict} />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Область</label>
                      <select
                        value={oblastSvgId}
                        onChange={(e) => setOblastSvgId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#171717]"
                      >
                        {Object.entries(OBLAST_NAMES_UK).map(([id, label]) => (
                          <option key={id} value={id}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="SVG X (0–1000)" value={coordX} onChange={setCoordX} />
                      <Field label="SVG Y (0–670)" value={coordY} onChange={setCoordY} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Опис</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent"
                    />
                  </div>
                </>
              )}

              {mode.type === 'author' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Ім’я*" value={firstName} onChange={setFirstName} required />
                    <Field label="Прізвище*" value={lastName} onChange={setLastName} required />
                    <Field label="Роки життя" value={years} onChange={setYears} placeholder="Напр. 1871–1913" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Населені пункти</label>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border border-[#111111]/15 dark:border-[#FFFFFF]/15 rounded-lg">
                      {settlements.map((s) => {
                        const checked = authorSettlements.includes(s.id);
                        return (
                          <label key={s.id} className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setAuthorSettlements((prev) =>
                                  checked ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                                )
                              }
                            />
                            <span>{s.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Коротка біографія</label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent"
                    />
                  </div>
                </>
              )}

              {mode.type === 'location' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Назва локації*" value={name} onChange={setName} required />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Населений пункт</label>
                      <select
                        value={settlementId}
                        onChange={(e) => setSettlementId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-[#FFFFFF] dark:bg-[#171717]"
                      >
                        {settlements.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Field label="Адреса" value={address} onChange={setAddress} />
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Опис локації</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm rounded-lg border border-[#111111]/15 dark:border-[#FFFFFF]/15 cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-semibold rounded-lg bg-[#F6C545] text-[#111111] hover:bg-[#e5b32e] cursor-pointer"
                >
                  Зберегти
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
}> = ({ label, value, onChange, placeholder, required }) => (
  <div>
    <label className="block text-sm font-medium mb-1.5">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545] transition-colors"
    />
  </div>
);
