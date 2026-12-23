import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  MessageSquare,
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  SearchX,
} from 'lucide-react';
import { LiteraryData, SeasonId, UserSubmission } from '../types';
import { SEASON_LABELS } from '../utils/helpers';
import { AdminEntityMode } from '../components/Modals';

/* ================= Search Not Found ================= */
export const SearchNotFoundPage: React.FC<{
  query: string;
  onOpenAddForm: () => void;
  onGoHome: () => void;
}> = ({ query, onOpenAddForm, onGoHome }) => (
  <div className="relative z-20 max-w-2xl mx-auto px-6 py-24 text-center flex flex-col items-center gap-6">
    <div className="w-16 h-16 rounded-full bg-[#F6C545]/25 text-[#111111] dark:text-[#F6C545] flex items-center justify-center">
      <SearchX className="w-8 h-8" />
    </div>
    <h1 className="font-display text-3xl sm:text-4xl font-bold leading-snug text-balance">
      Вибачте, цієї інформації ще немає на сайті.{' '}
      <button
        type="button"
        onClick={onOpenAddForm}
        className="underline decoration-[#F6C545] decoration-4 underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] transition-colors cursor-pointer"
      >
        Хочете додати?
      </button>
    </h1>
    {query && (
      <p className="text-sm text-[#111111]/60 dark:text-[#FFFFFF]/60">
        Ваш пошуковий запит: «{query}»
      </p>
    )}
    <button
      type="button"
      onClick={onGoHome}
      className="mt-2 px-6 py-2.5 rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 text-sm font-semibold hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
    >
      Повернутися на головну
    </button>
  </div>
);

/* ================= About Page ================= */
export const AboutPage: React.FC<{
  season: SeasonId;
  onChangeSeason: (s: SeasonId) => void;
}> = ({ season, onChangeSeason }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative z-20 max-w-[1000px] mx-auto px-6 lg:px-10 py-14 space-y-12"
  >
    <div className="space-y-4">
      <h1 className="font-display text-4xl sm:text-5xl font-bold">Про проєкт</h1>
      <p className="text-lg text-[#111111]/75 dark:text-[#FFFFFF]/75 leading-relaxed max-w-2xl">
        «ЛітМапа України» — це інтерактивний культурно-освітній простір, створений для того,
        щоб показати нерозривний зв’язок між українським словом і географією країни.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[#111111]/12 dark:border-[#FFFFFF]/12">
      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Ідея та мета</h2>
        <p className="text-sm sm:text-base text-[#111111]/75 dark:text-[#FFFFFF]/75 leading-relaxed">
          Кожне місто, селище чи вулиця України зберігає голоси письменників, які там жили,
          надихалися й створювали тексти. Наш проєкт збирає ці точки в єдиний інтерактивний
          атлас, щоб читачі, студенти й дослідники могли подорожувати країною крізь книжки.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Три виміри карти</h2>
        <ul className="space-y-2 text-sm sm:text-base text-[#111111]/75 dark:text-[#FFFFFF]/75 leading-relaxed">
          <li>1. Книги, написані про конкретний населений пункт чи його локації.</li>
          <li>2. Автори, які проживали й творили в цьому місті або регіоні.</li>
          <li>3. Літературні локації — як-от будинок «Слово» чи простір «Проліт» у Харкові.</li>
        </ul>
      </div>
    </div>

    <div className="pt-8 border-t border-[#111111]/12 dark:border-[#FFFFFF]/12 space-y-4">
      <h2 className="font-display text-2xl font-bold">Стилізація під пору року</h2>
      <p className="text-sm text-[#111111]/70 dark:text-[#FFFFFF]/70 max-w-xl">
        За замовчуванням фон сайту автоматично підлаштовується під поточну пору року.
        Ви можете перемкнути сезонне оформлення нижче.
      </p>
      <div className="flex flex-wrap gap-2">
        {(['winter', 'spring', 'summer', 'autumn'] as SeasonId[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChangeSeason(s)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              season === s
                ? 'bg-[#F6C545] text-[#111111]'
                : 'border border-[#111111]/15 dark:border-[#FFFFFF]/15 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8'
            }`}
          >
            {SEASON_LABELS[s]}
          </button>
        ))}
      </div>
    </div>

    <div className="pt-8 border-t border-[#111111]/12 dark:border-[#FFFFFF]/12 space-y-2 text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65">
      <h2 className="font-display text-xl font-bold text-[#111111] dark:text-[#FFFFFF]">
        Технічні принципи та безпека
      </h2>
      <p>
        Усі форми зворотного зв’язку блокують російські електронні домени (.ru, .рф, .su).
        Сайт містить захист від автоматизованого збору даних моделями ШІ (robots.txt і meta-теги
        opt-out) та делікатний водяний знак логотипу на сторінках.
      </p>
    </div>
  </motion.div>
);

/* ================= Contacts Page ================= */
export const ContactsPage: React.FC<{ onOpenFeedback: () => void }> = ({
  onOpenFeedback,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative z-20 max-w-[1000px] mx-auto px-6 lg:px-10 py-14 space-y-12"
  >
    <div className="space-y-4">
      <h1 className="font-display text-4xl sm:text-5xl font-bold">Контакти</h1>
      <p className="text-lg text-[#111111]/75 dark:text-[#FFFFFF]/75 max-w-2xl leading-relaxed">
        Маєте пропозиції, хочете доповнити інформацію про авторів чи помітили неточність?
        Напишіть команді проєкту «ЛітМапа України».
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#111111]/12 dark:border-[#FFFFFF]/12">
      <div className="p-6 rounded-xl border border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#F8F7F3] dark:bg-[#181818] space-y-3">
        <h2 className="font-display text-2xl font-bold">Автори та адміністратори</h2>
        <div className="space-y-2.5 text-sm text-[#111111]/78 dark:text-[#FFFFFF]/78">
          <p>
            <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
              Авторка ідеї:
            </span>{' '}
            Вікторія Савенко
          </p>
          <p>
            <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
              Технічний редактор:
            </span>{' '}
            Богдан Неумитий
          </p>
          <p>
            <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
              Редакція проєкту:
            </span>{' '}
            команда дослідників української літератури та цифрової гуманітаристики.
          </p>
          <p>
            <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
              Координаторка наповнення:
            </span>{' '}
            Марія Неумита
          </p>
          <p>
            <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
              Модерація реєстру:
            </span>{' '}
            головний адміністратор «ЛітМапа України»
          </p>
        </div>
      </div>

      <div className="p-6 rounded-xl border border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#F8F7F3] dark:bg-[#181818] flex flex-col justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold">Підтримка сайту</h2>
          <p className="text-sm text-[#111111]/70 dark:text-[#FFFFFF]/70">
            Активна електронна адреса для звернень, співпраці та уточнень:
          </p>
          <a
            href="mailto:support@litmapa.ua"
            className="inline-flex items-center gap-2 text-lg font-semibold underline decoration-[#F6C545] underline-offset-4 hover:text-[#b8890b] dark:hover:text-[#F6C545] pt-1"
          >
            <Mail className="w-5 h-5 text-[#F6C545]" />
            <span>support@litmapa.ua</span>
          </a>
        </div>

        <button
          type="button"
          onClick={onOpenFeedback}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] transition-colors cursor-pointer w-fit"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Залишити відгук</span>
        </button>
      </div>
    </div>
  </motion.div>
);

/* ================= Admin Login & Dashboard ================= */
interface AdminPageProps {
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  data: LiteraryData;
  submissions: UserSubmission[];
  onMarkReviewed: (id: string) => void;
  onDeleteSubmission: (id: string) => void;
  onOpenAdminEdit: (mode: AdminEntityMode) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  isAdmin,
  onLogin,
  onLogout,
  data,
  submissions,
  onMarkReviewed,
  onDeleteSubmission,
  onOpenAdminEdit,
}) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo concept credentials
    if (
      (login.trim().toLowerCase() === 'admin' ||
        login.trim().toLowerCase() === 'admin@litmapa.ua') &&
      password === 'litmapa2026'
    ) {
      setErr('');
      onLogin();
    } else {
      setErr('Невірний логін або пароль. Реєстрація можлива лише за дозволом головного адміністратора.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="relative z-20 max-w-md mx-auto px-6 py-20">
        <div className="p-8 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#FFFFFF] dark:bg-[#181818] shadow-lg space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-lg bg-[#F6C545] text-[#111111] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-bold">Вхід для адміністратора</h1>
            <p className="text-xs text-[#111111]/60 dark:text-[#FFFFFF]/60 leading-relaxed">
              Відкрита реєстрація відсутня. Доступ надається виключно з дозволу головного
              адміністратора сайту.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Логін або e-mail</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
                placeholder="admin@litmapa.ua"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 bg-transparent focus:outline-none focus:border-[#F6C545]"
              />
            </div>
            {err && <p className="text-xs text-[#b91c1c] dark:text-[#fca5a5]">{err}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#F6C545] text-[#111111] font-semibold text-sm hover:bg-[#e5b32e] cursor-pointer"
            >
              Увійти
            </button>
          </form>

          <p className="text-[11px] text-[#111111]/45 dark:text-[#FFFFFF]/45 pt-2 border-t border-[#111111]/10 dark:border-[#FFFFFF]/10 font-mono-num">
            Демо-доступ: admin@litmapa.ua / litmapa2026
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-20 max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#111111]/12 dark:border-[#FFFFFF]/12">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Панель адміністратора
          </h1>
          <p className="text-sm text-[#111111]/65 dark:text-[#FFFFFF]/65 mt-1">
            Ви увійшли з правами редагування карти, бібліотеки та географії.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#111111]/20 dark:border-[#FFFFFF]/20 text-sm font-medium hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Вийти</span>
        </button>
      </div>

      {/* Quick add buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onOpenAdminEdit({ type: 'book' })}
          className="p-4 rounded-xl bg-[#F6C545] text-[#111111] font-semibold text-sm flex items-center gap-2 hover:bg-[#e5b32e] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Додати книгу</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenAdminEdit({ type: 'author' })}
          className="p-4 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 font-semibold text-sm flex items-center gap-2 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F6C545]" />
          <span>Додати автора</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenAdminEdit({ type: 'settlement' })}
          className="p-4 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 font-semibold text-sm flex items-center gap-2 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F6C545]" />
          <span>Додати місто</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenAdminEdit({ type: 'location' })}
          className="p-4 rounded-xl border border-[#111111]/15 dark:border-[#FFFFFF]/15 font-semibold text-sm flex items-center gap-2 hover:bg-[#111111]/5 dark:hover:bg-[#FFFFFF]/8 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F6C545]" />
          <span>Додати локацію</span>
        </button>
      </div>

      {/* Counts summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y border-[#111111]/10 dark:border-[#FFFFFF]/10 text-sm">
        <div>
          <span className="block font-mono-num text-2xl font-bold">{data.settlements.length}</span>
          <span className="text-[#111111]/60 dark:text-[#FFFFFF]/60">Населених пунктів</span>
        </div>
        <div>
          <span className="block font-mono-num text-2xl font-bold">{data.authors.length}</span>
          <span className="text-[#111111]/60 dark:text-[#FFFFFF]/60">Авторів</span>
        </div>
        <div>
          <span className="block font-mono-num text-2xl font-bold">{data.books.length}</span>
          <span className="text-[#111111]/60 dark:text-[#FFFFFF]/60">Книг</span>
        </div>
        <div>
          <span className="block font-mono-num text-2xl font-bold">{data.locations.length}</span>
          <span className="text-[#111111]/60 dark:text-[#FFFFFF]/60">Локацій</span>
        </div>
      </div>

      {/* Submissions inbox */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold">
          Звернення та пропозиції користувачів ({submissions.length})
        </h2>
        {submissions.length === 0 ? (
          <p className="text-sm text-[#111111]/60 dark:text-[#FFFFFF]/60 py-8 text-center border border-dashed border-[#111111]/20 dark:border-[#FFFFFF]/20 rounded-xl">
            Поки що немає нових звернень.
          </p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-5 rounded-xl border border-[#111111]/12 dark:border-[#FFFFFF]/12 bg-[#F8F7F3] dark:bg-[#181818] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#111111]/55 dark:text-[#FFFFFF]/55">
                    <span className="font-semibold text-[#111111] dark:text-[#FFFFFF]">
                      {sub.kind === 'missing-info'
                        ? 'Пропозиція книги/міста'
                        : sub.kind === 'problem'
                          ? 'Повідомлення про проблему'
                          : 'Відгук'}
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">{sub.createdAt}</span>
                    <span>·</span>
                    <span>{sub.email}</span>
                    {sub.status === 'reviewed' && (
                      <>
                        <span>·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          Опрацьовано
                        </span>
                      </>
                    )}
                  </div>
                  {sub.bookTitle && (
                    <p className="font-semibold">
                      {sub.author} — «{sub.bookTitle}» ({sub.city}
                      {sub.year ? `, ${sub.year}` : ''})
                    </p>
                  )}
                  {sub.message && <p>{sub.message}</p>}
                  {sub.extraInfo && (
                    <p className="text-[#111111]/70 dark:text-[#FFFFFF]/70">{sub.extraInfo}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {sub.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => onMarkReviewed(sub.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-[#F6C545] text-[#111111] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Опрацьовано</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteSubmission(sub.id)}
                    aria-label="Видалити запис"
                    className="p-1.5 rounded border border-[#111111]/15 dark:border-[#FFFFFF]/15 hover:text-[#b91c1c] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
