# front-med-scheduler

Веб-клієнт системи розкладу занять медичного університету. API — [api-med-scheduler](https://github.com/Patriot0911/api-med-scheduler).

## Про проєкт

Університет веде розклад у таблицях і чатах: заняття переносяться, викладачі з різних кафедр ведуть спільні курси, студенти дізнаються про зміни із запізненням. Med Scheduler збирає розклад в одному місці:

- викладачі самі створюють заняття й серії занять, завідувачі кафедр бачать і правлять заняття своєї кафедри;
- студенти бачать розклад своєї групи, гість — публічний розклад без входу;
- адміністрація веде довідники (кафедри, групи, семестри, типи занять, дисципліни), користувачів і ролі;
- поверх розкладу — засідання викладачів, бібліотека навчальних матеріалів і експорт в Excel.

## Стек

| Шар | Технології |
|---|---|
| Фреймворк | Next.js 16 (App Router, `output: 'standalone'`), React 19, TypeScript strict |
| Серверні дані | TanStack Query 5, axios |
| Клієнтський стан | Redux Toolkit — лише статус автентифікації |
| Форми | react-hook-form + zod |
| i18n | i18next + react-i18next, мови `uk` і `en` |
| Стилі | SCSS-модулі на CSS-токенах, Tailwind 4 лише як утиліти |
| UI | власна дизайн-система (`components/ui`), react-big-calendar, framer-motion, react-hot-toast |
| Інше | dayjs, qrcode.react, react-icons |

## Сторінки

| Маршрут | Хто бачить | Що там |
|---|---|---|
| `/` | усі | Welcome, вхід |
| `/schedule` | усі, без входу | публічний календар занять |
| `/reset-password` | за посиланням | встановлення пароля токеном від адміністратора |
| `/dashboard` | авторизовані | Overview: картки статистики, профіль, заняття на сьогодні, найближче засідання |
| `/dashboard/study` | профіль студента | розклад своєї групи |
| `/dashboard/teaching` | профіль викладача | свої заняття, групи занять, створення занять і серій |
| `/dashboard/lessons` | авторизовані | усі доступні заняття |
| `/dashboard/materials` | профіль викладача | бібліотека матеріалів |
| `/dashboard/department/*` | завідувач кафедри | розклад кафедри з експортом, дисципліни, засідання |
| `/dashboard/admin/*` | за дозволами | заняття, засідання, матеріали без обмежень участі |
| `/dashboard/users`, `/dashboard/dictionaries` | за дозволами | користувачі й ролі, довідники |

Розділи розкладу залежать від профілю користувача (студент, викладач, завідувач), а не від дозволів: так влаштований доступ у домені викладачів на бекенді. Адмінські розділи — від дозволів.

## Архітектура

### Структура

```
src/
  app/
    layout.tsx               мова запиту, шрифти, провайдери, глобальні стилі
    providers.tsx            I18nProvider → StoreProvider → QueryClientProvider → AuthProvider
    (public)/                Welcome, /schedule, /reset-password
    (platform)/              RequireAuth + BaseLayout із сайдбаром для всього /dashboard
    healthz/                 healthcheck для Docker
  components/
    ui/                      дизайн-система: Button, Input, Select, MultiSelect, Modal, SideModal, Table, Tabs, Calendar, DatePicker, ...
    layout/                  BaseLayout, Sidebar, Header, Footer
    auth/ users/ lessons/ department/ disciplines/ meetings/ materials/ dictionaries/ overview/ schedule/
    modals/ providers/
  hooks/
    queries/<domain>/        один query-хук на файл
    mutations/<domain>/      один mutation-хук на файл
    shared/ calendar/ forms/ layout/ overview/ redux/
  interfaces/<domain>/       усі типи й пропси, дзеркало DTO і моделей бекенду
  configs/                   декларативні конфіги: сайдбар, дозволи, довідники, погляди занять, картки Overview
  lib/
    axios.ts                 apiClient з інтерсепторами
    auth-accounts.ts         збережені акаунти й токени
    services/<x>.service.ts  один клас на ресурс API
    query-client.ts errors.ts ...
  i18n/                      спільна частина, server/, client/, locales/<uk|en>/<namespace>.json
  store/                     Redux: лише authSlice
  styles/                    токени, міксини, брейкпоінти
```

### Шари даних

```mermaid
flowchart LR
    UI["Компонент<br/>*Section, *Modal"] --> H["use&lt;X&gt;Query / use&lt;X&gt;Mutation<br/>hooks/queries, hooks/mutations"]
    H <--> QC[("TanStack Query<br/>кеш за [QueryKey, ...params]")]
    H --> S["&lt;X&gt;Service<br/>lib/services"]
    S --> AX["apiClient<br/>lib/axios.ts"]
    AX -->|Bearer access| API([REST API])
    API -->|"{ status, data }"| AX
    AX -->|data| S
    AX -.->|IApiError| MC["MutationCache.onError<br/>toast, помилки на полях форми"]
    H -.->|успіх мутації| INV[invalidateQueries за ключами] -.-> QC
    UI --> R[("Redux<br/>лише auth.status")]
```

- Сервіс повертає вже розгорнутий `data` з обгортки API, тож хуки працюють із payload, а не з `AxiosResponse`.
- Ключ запиту — `[<X>QueryKey.Y, ...параметри]`; інвалідація йде за першим елементом.
- Серверні дані живуть лише в TanStack Query. Redux зберігає тільки `auth.status: 'init' | 'guest' | 'authenticated'`; дані користувача — у query `Me`.
- Типи в `interfaces/` повторюють DTO і моделі відповідей бекенду поле в поле. Зміни контракту вносяться в обох репозиторіях одночасно.

### Автентифікація і кілька акаунтів

```mermaid
sequenceDiagram
    autonumber
    participant Q as Запити (кілька паралельно)
    participant AX as apiClient
    participant AA as AuthAccounts (localStorage)
    participant API as REST API

    Q->>AX: get / post
    AX->>AA: access активного акаунта
    AX->>API: Authorization: Bearer access
    API-->>AX: 401
    Note over AX: усі паралельні 401 чекають на один проміс refresh,<br/>вкладки одного акаунта — під navigator.locks
    AX->>API: POST /auth/refresh (Bearer refresh)
    alt нова пара
        API-->>AX: tokens
        AX->>AA: зберегти ротовані токени
        AX->>API: повтор запитів з новим access
        API-->>Q: data
    else 401 / 403
        AX->>AA: акаунт → signed_out
        AX-->>Q: logout(), queryClient.clear()
    else мережа / 5xx
        AX-->>Q: помилка, сесія не чіпається
    end
```

- Логін кладе токени в `AuthAccounts` (до 5 акаунтів), а `user` — одразу в кеш query `Me`.

- Збережені акаунти перемикаються без повторного входу. Перемикання робить акаунт активним і перезавантажує сторінку, щоб скинути кеш і запити в польоті; інші вкладки підхоплюють зміну через подію `storage`.
- Акаунт із простроченим refresh лишається в списку з позначкою «Signed out» і просить лише пароль.
- `RequireAuth` стоїть один раз у `(platform)/layout.tsx`. `/schedule` і Welcome відкриті.

### Помилки

API повертає `{ status: false, statusCode, code, message, params?, errors? }`. `apiClient` приводить до цієї форми й мережеві збої (`network-error`), і HTML-відповіді проксі, і JSON-помилки в `Blob` при завантаженні файлів.

- Текст для користувача — переклад за `code` (`errors:codes.<code>` з підстановкою `params`); `message` бекенду — лише fallback.
- `MutationCache.onError` показує toast для будь-якої мутації. Мутація форми додатково розкладає `errors[]` по полях (`setError`) і показує банер у футері модалки; модалка підсвічується й один раз трясеться.
- Перелік перекладів `errors` перевіряється на повноту проти `ErrorCode` під час `tsc`.

### Доступ в UI

| Механізм на бекенді | Як виражений у UI |
|---|---|
| Дозволи | `usePermissions().hasAny([...])` з тим самим набором, що в `@Permissions(...)` ендпоінту, плюс `ADMIN`. Набори — `configs/access.config.ts` |
| Ієрархія ролей | прапорець `canManage` у відповіді; недоступний рядок таблиці не ховається, а блокується з поясненням (`rowLock`) |
| Участь у занятті | прапорець `canEdit` у кожному занятті; пункти сайдбару — предикат від профілю (`user.teacher`, `user.student`, `headOfDepartmentId`) |

Прихований пункт сайдбару не закриває маршрут, тому секції перевіряють доступ ще раз і показують заглушку.

### Розклад

Усі розділи занять рендерять один `LessonsBrowser view="study | teaching | department | all | admin"`. Набір фільтрів, можливість створювати й редагувати для кожного погляду — у `configs/lessons-views.config.ts`.

```mermaid
flowchart TD
    PAGE["page.tsx розділу"] --> LB["LessonsBrowser view"]
    LB --> CFG["LESSONS_VIEWS[view]<br/>source, scope, filters, canCreate, canEdit"]
    LB --> TB["LessonsToolbar<br/>пошук, Filters, Export"]
    TB <--> URL[("URL<br/>?date, view, mode, search, teacherIds, ...")]
    LB --> QSC["QuerySyncedCalendar"]
    QSC --> URL
    QSC --> RANGE["getCalendarRange<br/>видимі дні"]
    RANGE --> LQ["useLessonsQuery(view, params)"]
    LQ -->|source = list| L1["/lessons/list"]
    LQ -->|source = my| L2["/lessons/my?scope=..."]
    LQ -->|source = admin| L3["/admin/lessons"]
    LQ --> CAL["LessonsCalendar<br/>react-big-calendar"]
    CAL -->|клік по заняттю| DET["LessonDetailsModal<br/>Edit, якщо canEdit"]
    CAL -->|клік / виділення слоту, якщо canCreate| FORM["LessonFormModal"]
```

- Фільтри й режим (календар / список) зберігаються в URL з тими самими іменами, що й query-параметри API; посилання на відфільтрований розклад можна передати.
- Фільтри відкриваються в бічній `SideModal`; чернетка застосовується лише кнопкою, довідники вантажаться лише при відкритій модалці.
- Створення заняття: кнопка або виділення слоту в календарі. Схема форми — фабрика zod, що повторює правила бекенду (автор завжди серед викладачів, кафедри — лише кафедри обраних викладачів).
- Серії: щодня, щотижня, через тиждень або вибрані дні до кінцевої дати, до 200 занять. Дати будуються один раз і йдуть і в перегляд на двомісячному календарі, і в запит, тож створюється рівно те, що видно.
- Експорт в Excel — на сторінці кафедри й в адмінці: вибір колонок і періоду, файл приходить потоком.

### Довідники і семестри

Сторінка довідників повністю описана в `configs/dictionaries.config.tsx`: на кожну вкладку — дозволи, колонки, функція завантаження, форма, дії рядка, фільтри, ключі для інвалідації. Нова вкладка додається записом у конфіг і текстами.

Семестри мають перемикач «таблиця / календар». У календарі адміністратор виділяє період протягуванням, мишею чи з клавіатури, тягне межі семестрів, а перед збереженням бачить preview з бекенду: перетини, заняття поза новим періодом і заняття без семестру, які можна прив'язати.

### i18n

- Мова запиту: cookie `NEXT_LOCALE` → `Accept-Language` → `uk`. Без префікса мови в URL. Перемикання пише cookie й перезавантажує сторінку, тож тексти, dayjs і zod завжди однієї мови.
- Модуль розділено на `server/` і `client/`; межу стережуть `import 'server-only'` / `'client-only'`, порушення ламає збірку.
- Переклади — JSON на namespace. Українські ресурси типізовані англійськими, тож брак ключа валить `tsc`.
- Конфіги зберігають ключі, а не тексти; фрази не склеюються в коді; множина — суфіксами i18next (`_one / _few / _many / _other` для `uk`).

### Стилі й дизайн-система

- Кольори, радіуси, тіні, типографіка — CSS-токени в `styles/abstracts`; компоненти стилізуються SCSS-модулями, mobile-first через міксин `mq()`.
- `components/ui` — власний кіт: пара базовий компонент + `Form*`-обгортка для react-hook-form, оверлеї через спільний хук позиціонування, compound-компоненти для модалок (`Header / Body / Footer`). Пропси компонентів — в `interfaces/ui`.

## Запуск локально

Потрібні Node.js 22 і запущений [api-med-scheduler](https://github.com/Patriot0911/api-med-scheduler).

```bash
cp .env.example .env        # NEXT_PUBLIC_API_URL=http://localhost:3001/api
npm ci
npm run start:dev
```

| Команда | Що робить |
|---|---|
| `npm run start:dev` | dev-сервер |
| `npm run build` / `npm run start` | продакшн-збірка / запуск |
| `npm run lint` | eslint (next core-web-vitals + typescript) |
| `npx next typegen && npx tsc --noEmit` | перевірка типів, як у CI |

`NEXT_PUBLIC_API_URL` вказується з суфіксом `/api`; шляхи в сервісах його не містять.

## Деплой

- Docker-образ запускає `.next/standalone/server.js`, healthcheck — `GET /healthz`.
- `NEXT_PUBLIC_API_URL` вшивається в клієнтський бандл під час `next build`, тому передається як build-arg і образ збирається окремо під кожне середовище:

  ```bash
  docker build --build-arg NEXT_PUBLIC_API_URL=https://api.<домен>/api .
  ```

- Гілки: `master` — розробка, `production` — задеплоєний стан (PR `master → production`).
- `ci.yml` (PR, push у `master`): lint, `next typegen` + `tsc --noEmit`, збірка образу без push.
- `deploy.yml` (push у `production`): CI → образ у GHCR (`latest`, `sha-<short>`) → SSH на сервер → `docker compose pull && up -d` у `/app/med-scheduler/front` → очікування `healthy`. Compose сервера — [deploy/docker-compose.yml](deploy/docker-compose.yml), сервіс слухає `127.0.0.1:4000` за reverse proxy.

Загальна схема продакшн-стеку — `deploy/README.md` у репозиторії API.

## Документація

- `docs/domain.md` у репозиторії API — доменна модель, правила доступу, коди помилок, карта ендпоінтів.
- `docs/database.md` у репозиторії API — ER-діаграма БД, зовнішні ключі, обмеження.
- [.claude/README.md](.claude/README.md) — як організована специфікація для ШІ-агентів.
