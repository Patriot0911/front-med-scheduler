# front-med-scheduler

Веб-клієнт розкладу занять медичного університету: календар занять, публічний розклад, керування користувачами та довідниками.
API — сусідній репозиторій `../api-med-scheduler`. Доменна модель і правила доступу описані в `../api-med-scheduler/docs/domain.md`.

## Правила

Обов'язкові правила (git, операції й секрети, конвенції коду) — у `.claude/rules/`, карта «контекст → файл» — [.claude/rules/index.md](.claude/rules/index.md). Тут вони не повторюються.

## Гілки й CI

- `master` — розробка; `production` — те, що задеплоєно (деплой — лише з неї, через PR `master → production`). Гілку `staging` поки не плануємо.
- `.github/workflows/deploy.yml` — на push у `production` і вручну: `ci.yml` (`workflow_call`) → образ у GHCR (`latest`, `sha-<short>`, build-arg `NEXT_PUBLIC_API_URL` з repository variable) → SSH на сервер, `docker compose pull && up -d` у `/app/med-scheduler/front`, очікування `healthy`. Compose на сервері — `deploy/docker-compose.yml` (`127.0.0.1:4000`); загальний опис деплою — `../api-med-scheduler/deploy/README.md`.
- `.github/workflows/ci.yml` запускається на PR у `master` / `production`, на push у `master`, вручну і з `deploy.yml`. Jobs:
  - `quality` — `npm run lint` (падає лише на помилках, попередження допустимі), `next typegen` + `tsc --noEmit`;
  - `docker` — збірка образу без push; `next build` іде всередині Dockerfile, тож це й перевірка збірки. `NEXT_PUBLIC_API_URL` — з repository variable або заглушка.
- Dependabot (`.github/dependabot.yml`) — npm, docker, github-actions, PR у `master`.

## Стек

Next.js 16 (App Router) · React 19 · TypeScript (strict) · i18next + react-i18next · TanStack Query 5 · Redux Toolkit (лише стан автентифікації) · axios · react-hook-form + zod · SCSS-модулі + CSS-токени · Tailwind 4 (лише утиліти) · framer-motion · react-big-calendar · dayjs · react-hot-toast · react-icons.

## Команди

```bash
npm run start:dev   # next dev (README зі згадкою `npm run dev` застарів)
npm run build
npm run start
npm run lint        # eslint (next core-web-vitals + typescript)
```

- `.env`: `NEXT_PUBLIC_API_URL=http://localhost:3001/api` (з суфіксом `/api`; шляхи в сервісах його не містять).
- Docker: `docker build --build-arg NEXT_PUBLIC_API_URL=https://api.<домен>/api .` — змінна вшивається в клієнтський бандл під час збірки, тому образ збирається окремо під кожне середовище (без build-arg збірка падає). `.env` до образу не потрапляє (`.dockerignore`). Healthcheck — `GET /healthz`.
- Тестів немає.

## Скіли й правила

Процедури — у `.claude/skills/`: `frontend-rebuild-plan` (рішення дня нуль і порядок побудови), `frontend-domain` (бізнес-правила → UI), `frontend-api-resource`, `frontend-ui-kit`, `frontend-styling`, `frontend-i18n`, `frontend-forms`, `frontend-modals`, `frontend-feature-section`. Короткі обмеження — `.claude/rules/`, вхід — `index.md`.
Сабагент `frontend-developer` — `.claude/agents/` (з кореневої папки доступний через symlink `../.claude/agents/`): реалізація задач у цьому репо за контрактом API; його задачі роздає `feature-orchestrator` з `../api-med-scheduler/.claude/agents/`.

## Структура

```
src/
  app/
    layout.tsx                 # мова запиту, шрифти, Providers, Toaster, global.scss
    providers.tsx              # I18nProvider → StoreProvider → QueryClientProvider → AuthProvider
    (public)/page.tsx          # Welcome (/): відкрита всім, кнопка входу або «Open dashboard»
    (public)/schedule/         # публічний календар без сайдбару
    (platform)/layout.tsx      # RequireAuth + BaseLayout (сайдбар) для всього дашборду
    (platform)/dashboard/      # /dashboard (Overview: картки статистики + «Мої заняття сьогодні»), /study, /teaching, /lessons (усі), /department/schedule, /department/disciplines, /department/meetings, /materials, /admin/lessons, /admin/meetings, /admin/materials, /users, /dictionaries
  components/
    ui/                        # дизайн-система: Button, Input, Textarea, Form*, Select, MultiSelect, Modal, SideModal, Table, Tabs, Calendar, DatePicker, TimePicker, DateTimeField, ...
    layout/                    # BaseLayout, Sidebar (+ components/), Header, Footer
    auth/                      # AuthModal, ProfileModal (+ AccountsTab), AccountsList, LogOutModal, RequireAuth, RequirePermission
    welcome/                   # WelcomeHero
    dictionaries/              # DictionarySection, таблиця, тулбар, cells/, filters/ (фільтри вкладок), forms/<X>FormModal
    users/                     # UsersSection, UsersTable, UsersToolbar, cells/, forms/UserFormModal
    lessons/                   # *LessonsSection → LessonsBrowser (тулбар + QuerySyncedCalendar → LessonsSection → LessonsCalendar), LessonDetailsModal
    department/                # секції розділу «Кафедра» (розклад кафедри, дисципліни, засідання)
    meetings/                  # засідання: деталі, форма, поле матеріалів, MeetingModals, таблиця, адмін-секція
    disciplines/               # спільні для сторінки завідувача й адмін-довідника: форма, склад викладачів, попередження, клітинка складу, панель матеріалів дисципліни
    materials/                 # бібліотека матеріалів: MaterialsSection (/materials), AdminMaterialsSection, MaterialItem / MaterialLinks / MaterialLinkModal, MaterialsPicker, RelatedMaterials (спільний блок «Пов'язані матеріали»)
    schedule/                  # компоненти сторінки /schedule
    overview/                  # Overview: OverviewStats (віджет профілю + сітка карток), StatCard, FlipStatCard, ProfileWidget (+ components/), OverviewRoleSwitch, TodayLessons
    modals/                    # загальні модалки: ConfirmModal, DictionaryModal
    providers/                 # StoreProvider, AuthProvider
  hooks/
    queries/<domain>/use<X>Query.ts
    mutations/<domain>/use<X>Mutation.ts
    redux/                     # типізовані useAppDispatch/useAppSelector + селектори
    shared/                    # useDebouncedValue, useMediaQuery, useNow, useOnClickOutside, usePersistentState, useTabParam
    calendar/, forms/, layout/ (useSidebarState, useNavbarGroups), overview/ (useOverviewRole)
  interfaces/<domain>/         # УСІ типи й пропси (не поруч з компонентом); ui/*.d.ts — пропси ui-компонентів
  configs/                     # декларативні конфіги: dictionaries.config.tsx, overview-stats.config.tsx, sidebar, permissions, *.dictionary.ts (тексти кнопок)
  lib/
    axios.ts                   # apiClient з інтерцепторами
    auth-accounts.ts, jwt.ts   # збережені акаунти й токени; декодування JWT (лише підказки, без перевірки)
    services/<x>.service.ts    # один клас на ресурс API
    query-client.ts, cn.ts, dayjs.ts, errors.ts, loading-mappers.ts, overview.ts, password.ts
  i18n/                        # config, create-i18n (спільні); server/ (server-only); client/ (client-only); locales/<uk|en>/<ns>.json
  store/                       # makeStore, storeRef (доступ до стору поза React), slices/authSlice
  styles/                      # abstracts (токени, міксини, брейкпоінти), base, vendors
  fonts/                       # next/font: geist, jost, oswald
```

## Потік даних

### HTTP і автентифікація

- `apiClient` (`lib/axios.ts`):
  - додає `Authorization: Bearer <access>` активного акаунта (`AuthAccounts.getAccessToken()`, з пам'яті);
  - на 401 один раз робить refresh (паралельні запити чекають на той самий проміс; вкладки одного акаунта — під `navigator.locks`, і вкладка, що чекала, бере вже ротовані іншою токени). Сесію завершує лише відхилений токен (401 / 403): акаунт позначається `signed_out`, `logout()` + `queryClient.clear()`. Мережеві помилки й 5xx сесію не чіпають;
  - **розгортає обгортку API**: сервіси одразу повертають `data` з `{ status, data }`, тож `apiClient.get<...>()` віддає payload, а не `AxiosResponse`;
  - помилки reject-ить як `IApiError` `{ status: false, statusCode, code, message, params?, errors? }` (формат і коди — `../api-med-scheduler/docs/domain.md`, «Помилки API»); без відповіді — `code: 'network-error'`, не-JSON відповідь (HTML проксі) — `service-unavailable` / `bad-request`. Для `responseType: 'blob'` JSON-тіло помилки, що прийшло як `Blob`, інтерсептор розбирає сам, тож форма помилки та сама.
- **Помилки в UI** (`lib/errors.ts`, `lib/query-client.ts`): текст — лише за `code` з namespace `errors` (`errors:codes.<code>`, `params` підставляються), `message` бекенду — fallback. `MutationCache.onError` показує toast для будь-якої мутації; мутація форми (`meta.form` ← параметр `form` хука ← `formErrorsTarget({ methods, fieldMap?, fieldLabels? })`) ще й кладе помилки на поля (`setError`) і в банер `root.server` (`FormError` у `Modal.Footer`), а toast стає коротким «подробиці у формі». Модалка з такою помилкою червоніє (смуга, `:has(form[data-state='error'])`) і раз трясеться; стан знімається першою ж зміною форми або новим сабмітом. Анімації — `configs/motion.config.ts`, `MotionConfig reducedMotion="user"` у `providers.tsx`.
- **Кілька акаунтів** (`lib/auth-accounts.ts`, `AuthAccounts`): `localStorage.auth_accounts` — до `MAX_ACCOUNTS` (5) записів `{ id, email, fullName, status, accessToken, refreshToken, lastUsedAt }`, `auth_active_account` — лише id активного, спільного для всіх вкладок. Список парситься в пам'ять один раз (і знову на `storage` чи перед refresh), активний — посилання в ньому. Компоненти читають через `useAuthAccounts()` (`useSyncExternalStore`).
  - Акаунт, не використаний тиждень (протермінований refresh, `exp` з JWT), при старті стає `signed_out`: токени стираються, запис лишається з позначкою «Signed out» і просить пароль знову. Так само після відхиленого refresh.
  - Перемикання — `AuthAccounts.switchTo(id)`: робить акаунт активним і **перезавантажує** на `/dashboard` (скидає кеш, запити в польоті, сторінку, недоступну новому акаунту). Інші вкладки на зміну активного id перезавантажуються самі (`AuthProvider`).
  - `useLogoutMutation(accountId?)` — `POST /auth/logout` з refresh-токеном цього акаунта (тож працює й для неактивних), видаляє запис; вихід з активного перемикає на останній живий акаунт або в гостя. `useLogoutAllMutation` — усі одразу.
  - UI: вкладка **Accounts** у `ProfileModal` (`AccountsList` + «Add account» / «Log out of all», дії — з `ConfirmModal`); «Add account» — `AuthModal mode="add-account"` (зберігає акаунт без активації, перемикання — в `onAuthenticated`). Гостьова `AuthModal` показує збережені акаунти: живий — перемкнутись, `signed_out` — підставити email.
  - Старі ключі `access_token` / `refresh_token` переносяться в список при першому запуску; профіль запису оновлюється з `useMeQuery`.
- Redux зберігає лише `auth.status`: `'init' | 'guest' | 'authenticated'`. `AuthProvider` на старті викликає `initAuth()`. Дані користувача **не** в Redux, а в query `[AuthQueryKey.Me]` (`useMeQuery`). Логін кладе `user` прямо в кеш через `setQueryData`.
- Не додавай нових slice-ів для серверних даних — це завжди TanStack Query.

### Сервіси (`lib/services/*.service.ts`)

```ts
export enum DepartmentsQueryKey {
  DepartmentsList = 'departmentsList',
};

class DepartmentsService {
  static async getDepartments(params: IFilterParams = { page: 1, pageSize: 20 }): Promise<IDepartmentResponse> {
    return apiClient.get('/departments', { params, });
  }
  ...
}

export default DepartmentsService;
```

- Клас зі статичними методами, default export; поруч експортується enum `<X>QueryKey`.
- Типи payload / response — з `interfaces/<domain>/`. Списки: `IGenericListResponse<T>` = `{ items, meta: { count } }`.
- Масиви в query — `paramsSerializer: { indexes: null }` (`roleIds=a&roleIds=b`), див. `users.service.ts`.
- `/dictionaries/*` (легкі списки `{ id, name }` для селектів і підписів id → назва) — у `DictionariesService` з окремим enum `DictionaryQueryKey`.

### Query / mutation хуки

- Один хук — один файл, default export: `hooks/queries/<domain>/use<X>Query.ts`.
- Ключ: `[<X>QueryKey.Y, ...параметри]`. Інвалідація йде за першим елементом (`invalidateQueries({ queryKey: [key] })`).
- Таблиці: `placeholderData: (prev) => prev`, `staleTime: 30s`; довідники: `staleTime: 5 хв`, параметр `enabled` для ледачого завантаження.
- Мутації довідників і користувачів — через `useDictionaryMutation({ mutationFn, invalidateKeys, successMessage, onSuccess, form })`: інвалідація + toast успіху; помилки — глобально (див. «Помилки в UI»). Після змін інвалідуй і список таблиці, і відповідний `DictionaryQueryKey`.

### Дозволи на клієнті

- `usePermissions().hasAny([...])` — **OR**, як і на бекенді. Перевіряй тим самим набором дозволів, що в `@Permissions(...)` ендпоінту, **плюс** `Permission.ADMIN`: на бекенді admin проходить guard автоматично, а `hasAny` такого байпасу не має.
- Набори дозволів розділів — `ACCESS` у `configs/access.config.ts` (`read` = read + manage + admin, `manage` = manage + admin, як і на бекенді, де `manage_*` дає читання). Сайдбар, секції й `dictionaries.config.tsx` беруть їх звідти; пункт «Довідники» видно, якщо доступна хоч одна вкладка (`DICTIONARIES_READ_PERMISSIONS`).
- Чи можна редагувати конкретного користувача або роль, визначає не дозвіл, а ієрархія ролей на бекенді. Для цього використовуй прапорець `canManage` з відповіді `/users` і `/roles`. Недоступні рядки не ховаються: `Table` приймає `rowLock` (`isLocked` + `reason`), показує замочок із підказкою, вимикає дії й клік по рядку. У довідниках це поле `rowLock` у конфігу (див. roles).
- `Permission` enum — дзеркало бекенду (`interfaces/auth/permission.ts`); підписи — `configs/permissions.config.ts`. Новий дозвіл додається в обидва файли (і на бекенді, див. `api-med-scheduler/CLAUDE.md`).
- Секції самі показують заглушку «You don't have access…», якщо `!hasAny(READ_PERMISSIONS)` (див. `UsersSection`, `DictionarySection`).
- `RequireAuth` стоїть один раз у `(platform)/layout.tsx` і закриває весь `/dashboard/*`: гостя перекидає на `/` (Welcome). У сторінках дашборду його не повторюй. Welcome і `/schedule` guard-ом не закриті. `RequirePermission` перевіряє через `every` (AND), на відміну від `hasAny`.
- Нова сторінка дашборду: `app/(platform)/dashboard/<name>/page.tsx` + пункт у потрібній групі `SIDEBAR_GROUPS` (`configs/sidebar.config.ts`) з `href: '/dashboard/<name>'`.
- Після успішного входу `AuthModal` викликає `onAuthenticated(user)` (коли спливає таймер 1500ms). Welcome передає туди перехід на `/dashboard`.

### Сайдбар і розділи занять

- `SIDEBAR_GROUPS` — групи за змістом з підписом-заголовком; порядок у масиві = порядок у навбарі. **Schedule** — усі календарі занять (Studying, Teaching, All lessons); **For teachers** («Викладачу») — «Матеріали» — лише з профілем викладача (`user.teacher`); **Department** («Кафедра», лише завідувач — `user.teacher.headOfDepartmentId`) — розклад кафедри, дисципліни, засідання; **Administration** — адмінські розділи.
- Видимість пункту — предикат `isVisible({ user, hasAny })`, а не масив дозволів: розділи занять залежать від **профілю** (`user.student` / `user.teacher`), бо в домені викладачів `Permission` нічого не вирішує. Адмінські пункти — через `hasAny` з тими ж наборами, що й у секціях. `useNavbarGroups` фільтрує пункти й прибирає порожні групи.
- Розділи занять:

  | Маршрут | Хто бачить | Дані (після інтеграції) |
  |---|---|---|
  | `/dashboard/study` | є `student` | `/lessons/my?scope=studying` |
  | `/dashboard/teaching` | є `teacher` | `scope=teaching`; у режимі списку групи — `/lessons-groups/usable/list` |
  | `/dashboard/department/schedule` | завідувач (`headOfDepartmentId`) | `scope=department` + експорт; той самий `TeacherLessonsPanel`, що й `/teaching` |
  | `/dashboard/lessons` | усі | `/lessons/list` |
  | `/dashboard/admin/lessons` | `read_lessons` / `manage_lessons` / `admin` | `/admin/lessons`: усі заняття без обмежень видимості й доступу; редагування — лише з `manage_lessons` / `admin` |

  Секції ще раз перевіряють профіль і показують заглушку: прихований пункт навбару не закриває маршрут.

### Фільтри занять

- Кожен розділ рендерить `LessonsBrowser view={...}` (`study` | `teaching` | `department` | `all` | `admin`). Набір фільтрів погляду — `LESSONS_VIEWS` у `configs/lessons-views.config.ts`; підписи мультиселектів — `lessons:filters.<key>.{label,placeholder,search}`. Новий фільтр: поле в `ILessonsFilters` (= ім'я query-параметра бекенду) → `EMPTY_LESSONS_FILTERS` → тексти `filters.<key>` в обох `lessons.json` (без них `tsc` падає) → довідник у `useLessonsFilterOptions` → ключ у потрібних поглядах.
- Стан — у URL через `useLessonsFiltersParams(keys)`: `?search=` і повторювані ключі масивів (`teacherIds=a&teacherIds=b`), ті самі імена, що й у API. Хук читає й пише лише ключі свого погляду.
- `LessonsToolbar`: пошук (debounce → URL) і кнопка «Filters» з лічильником, що відкриває `LessonsFiltersModal` (`SideModal`, щоб календар не зсувався, а випадні списки не обрізались). Чернетка живе в `LessonsFiltersForm`, яка монтується лише при відкритій модалці, тож кожне відкриття починається із застосованих фільтрів; застосовує лише «Apply filters». Довідники вантажаться лише при відкритій модалці й лише для фільтрів погляду. Так само влаштовані фільтри матеріалів (`MaterialsFiltersModal`, набір ключів — `MATERIALS_FILTER_KEYS[source]` у `lib/materials.ts`) і адмінки засідань (`MeetingsFiltersModal`); кнопка з лічильником — `ui/FiltersButton`, пошук завжди лишається в тулбарі.
- `/dictionaries/*`, з яких беруться опції, доступні будь-якому токену (зокрема `departments`), тож фільтри працюють і для студентів.

### Створення занять

- Погляди з `canCreate` у `LESSONS_VIEWS` (`teaching`, `department`, `admin` — в адмінці лише разом із `canEdit`, тобто з `manage_lessons` / `admin`): кнопка «Add lesson» у тулбарі (`nextHourLessonDraft`) і клік / виділення слоту календаря (`slotToLessonDraft`: день у місячному виді → 9:00, одиночний клік → `DEFAULT_LESSON_DURATION`, протягнутий діапазон → його тривалість).
- `LessonFormModal` — центрована `Modal size="lg"`; `LessonForm` монтується лише при відкритті, тож стартує з чернетки без `reset`-ефектів. Схема — фабрика `createLessonSchema({ teacherId, headsOwnDepartment })`, бо правило «кафедри — лише кафедри обраних викладачів» (так само перевіряє бекенд) залежить від довідника викладачів. Автор завжди серед викладачів: поле блокує його через `lockedValues` («(you)», зняти не можна).
- Тип заняття (`lessonTypeId`) обов'язковий у кожному занятті й серії: селект поруч із назвою, опції — `/dictionaries/lesson-types`; при редагуванні поточний тип є в списку завжди. Довідник типів — вкладка `lessonTypes` на `/dashboard/dictionaries` (`read/manage_lesson_types`); тип, що використовується в заняттях, бекенд не видаляє (409 `lesson-type-in-use`). Зміна типу інвалідує `LESSON_TYPES_INVALIDATE_KEYS` (таблиця, довідник, усі списки занять — у них `lessonTypeName`).
- Дисципліна (`disciplineId`) — опційна (`''` → `null`, «Без дисципліни» очищає), повне поле під назвою. Опції «Назва — Кафедра»: у домені викладачів — `GET /disciplines/usable` (ті, де я у складі, плюс усі дисципліни кафедри, яку я очолюю), в адмінці — `/dictionaries/disciplines`; поточна дисципліна заняття лишається у варіантах (бекенд перевіряє лише нове значення).
- Кафедри заняття — мультиселектор `departmentIds` (0..N): опції — кафедри обраних викладачів; у вкладці Department за замовчуванням вибрана своя. Модель заняття: `departmentIds` + `departments` (`{ id, name }[]`).
- Група занять заняттю **не обов'язкова** (`lessonGroupId` / `lessonGroupName` можуть бути `null`); наявну групу в модалці не вибирають — нова група створюється лише разом із серією (нижче). Бекенд для цього вже має `GET /lessons-groups/usable` (групи, куди викладач може класти заняття).
- `useCreateLessonMutation` інвалідовує всі `LessonsQueryKey` і адмінський список груп.
- **Створення в адмінці** (`source: 'admin'`): мутації створення (`useCreateLessonMutation`, `useCreateLessonSeriesMutation`, `useAddLessonsToGroupMutation`) приймають `source` і йдуть у `POST /admin/lessons`, `/admin/lessons-groups/with-lessons`, `/admin/lessons-groups/:id/lessons`. Адмін вибирає будь-яких викладачів і сам до них не додається (нічого не заблоковано, профіль викладача не потрібен), кафедри — будь-які, «Existing group» серії — усі групи з довідника. Група нової серії — без автора, тож керує нею лише адмінка.
- **Група занять і повтори** («Add to a lesson group» під нотаткою → `RecurrenceSection`, відділена лінією й заголовком). Група: **New group** (назва; іде в `POST /lessons-groups/with-lessons` разом із заняттями) або **Existing group** — одна з моїх груп (`GET /lessons-groups/my`, автор — я; заняття йдуть у `POST /lessons-groups/:id/lessons`; бекенд додатково перевіряє `canUseGroup`). Repeats: `none` (лише це заняття — група для занять, які додаватимуться пізніше), `daily` / `weekly` / `biweekly` по днях тижня до «Until», або `custom` (перше заняття + вибрані дні). Дати будує `buildSeriesDates` (`lib/lesson-recurrence.ts`): у локальному часі, час кожного заняття — з «Starts at», один на день, сортовані; ≤ `MAX_SERIES_LESSONS` (200). Ті самі дати йдуть у перегляд у `MultiMonthCalendar` (два місяці поруч; у `custom` дні вибираються кліком, перше заняття заблоковане, дні до нього недоступні), кнопку «Create N lessons» і запит, тож створюється рівно те, що видно.

### Перегляд і редагування занять

- `LessonDetails` — спільний вміст деталей заняття (`LessonDetailsModal`, модалка тижня, таблиця): плашка «коли» (дата, час і тривалість, тип заняття), далі секції `ui/DetailSection` — дисципліна (лише якщо є), викладачі й групи (`ui/TagList`), нотатка, пов'язані матеріали. Кафедри й семестр у деталях не показуються. `MeetingDetails` побудований так само (плашка з «Підключитися», автор, викладачі, кафедри, нотатки, матеріали). Кнопка **Edit** — коли `lesson.canEdit` (викладач заняття або завідувач його кафедри) і погляд дозволяє редагувати (`LessonsBrowser canEdit`; в адмінці — лише з `manage_lessons`).
- **Місячний вид:** клік по дню відкриває `WeekLessonsModal` — заняття тижня за днями з уже завантажених даних місяця; заняття відкривається в тій самій модалці («Back»), там же «Add lesson» на цей день (якщо погляд `canCreate`). Створення кліком по слоту лишилось у тижневому й денному видах.
- **Редагування** — та сама `LessonFormModal` з `lesson` (без секції груп): `PATCH /lessons/:id`, в адмінці (`source: 'admin'`) — `PATCH /admin/lessons/:id`. Надсилаються всі поля, зокрема `date`. Поле **Lesson group** (замість секції груп): «No group» (`lessonGroupId: null`) або одна з моїх груп (`/lessons-groups/my`; в адмінці — усі з довідника), поточна група заняття є в списку завжди; бекенд перевіряє `canUseGroup` при зміні. Себе як викладача заняття форма блокує; кафедри, що вже є в занятті, лишаються допустимими (як на бекенді); в адмінці правила кафедр немає.

### Експорт занять

- Кнопка «Export» лише на сторінці завідувача (`/dashboard/department/schedule`, погляд `department`) і в адмін-панелі занять (`admin`, і для read-only адміна — не залежить від `canEdit`); на `all`, `teaching`, `study` її немає. Погляди й види експорту — `LESSONS_EXPORTS` у `configs/lessons-export.config.ts` (етап 1: `department` / `admin` → `filtered_list`), перевірка погляду — `isLessonsExportView`; там же дефолтні колонки й пресети періоду. Тексти — namespace `export`.
- Експорт синхронний, файли на сервері не зберігаються. `LessonsExportService.exportFile(view, payload)` (`responseType: 'blob'`) має два шляхи: `department` → `POST /lessons/exports` з `scope: 'department'`, `admin` → `POST /admin/lessons/exports` без `scope`. `useExportLessonsMutation(view)` зберігає blob під `lessons_<from>_<to>.xlsx` (`getExportFileName`, дати в часовому поясі браузера — тому ж, що йде в `tz`), успіх закриває модалку.
- `LessonsExportModal`: період із пресетами (≤ 366 днів, zod), колонки, фільтри — ключі свого погляду (`LESSONS_VIEWS[view].filters`), оцінка «≈ N» (`useLessonsCountQuery(view, …)`, `pageSize=1` → `meta.count` з джерела погляду: `department` → `/lessons/my?scope=department`, `admin` → `/admin/lessons`; ключі `LessonsQueryKey.My` / `Admin`); N > `EXPORT_MAX_LESSONS` — попередження й заблокована кнопка.
- Помилки — за кодом (`export-in-progress`, `exports-busy`, `export-too-many-lessons`, …) у банері форми експорту; обрив потоку — загальна помилка.

### Календар / список (адмінка й викладач)

- `/dashboard/admin/lessons`, `/dashboard/teaching` і `/dashboard/department/schedule`: `?mode=calendar|list` (`LessonsModeSwitch`, `useTabParam(MODES, 'mode')`). Пошук і фільтри в URL спільні для обох режимів. Тексти режимів і вкладок списку — `lessons:listMode.*`.
- Режим списку — `LessonsListPanel` з вкладками lessons / lesson-groups (параметр задає секція: в адмінці `?tab=`, у викладача `?list=`): `LessonsBrowser mode="list"` (тулбар + `LessonsTable` з пагінацією, за замовчуванням лише майбутні — `dateFrom` = сьогодні, перемикач «Include past lessons») і `LessonGroupsList source` (пошук + `LessonGroupsTable`).
- Джерело груп — `TLessonGroupsSource`: `admin` → `/admin/lessons-groups` (`LessonGroupsQueryKey.AdminList`), `usable` → `/lessons-groups/usable/list` (`UsableList`; мої групи й групи моєї кафедри). Заняття групи в модалці беруться з `/lessons/list` (погляд `all`) у викладача і з `/admin/lessons` в адмінці. Викладач не перейменовує й не видаляє групу (`canManage={false}`), але **автор групи** (`group.canManageLessons` з `usable/list`) на екрані Lessons виймає будь-які заняття (`POST /lessons-groups/:id/lessons/remove`) і додає наявні, які сам веде (`AssignLessonsModal` бере погляд `teaching`, `PUT /lessons-groups/:id/lessons`). Видалення занять — лише в адмінці. Редагування рядка у викладача є лише для занять з `canEdit` (`LessonFormModal source="my"`). Модалка рахує `canManageLessons` так: в адмінці це `canManage`, у викладача — прапорець групи. Мутації `useAssign…` / `useRemoveLessonsFromGroupMutation(source, …)` вибирають ендпоінт за джерелом. Мутації занять і груп інвалідовують обидва ключі списків груп.
- **Керування групою** (`LessonGroupsList`, адмінка): клік по рядку або іконка редагування (олівець, як в інших таблицях) відкриває `LessonGroupModal` — центровану `Modal lg` з двома екранами (перехід як у `WeekLessonsModal`, варіанти — `lib/modal-screens.ts`). **Огляд** — форма модалки: назва й нотатка, «Save changes» у футері (активна лише зі змінами, закриває модалку); форма живе в `LessonGroupModal`, тож правки переживають перехід на екран Lessons і назад. Там же лише статистика з рядка списку (кількість занять і період) і кнопка «Edit lessons»; заняття вантажаться лише на екрані Lessons; видалення групи — тиха кнопка «Delete group» з іконкою в хедері (`Modal.Header actions`). **Lessons**: таблиця занять із чекбоксами (клік по рядку теж вибирає / знімає вибір) (`createSelectColumn` з `components/ui/Table/selectColumn`) і масовими «Take out» / «Delete», дії рядка (редагувати через `LessonFormModal source="admin"`, вийняти, видалити) — усе з підтвердженням `ConfirmModal`; «Add existing lessons» → `AssignLessonsModal` (пошук, «Only lessons without a group» = `withoutLessonGroup`, вибір зберігається між сторінками). `DeleteLessonGroupModal` питає, чи видаляти й заняття (за замовчуванням ні); його перемонтовують новим `key` на кожне відкриття, щоб вибір і мутація починались наново. Без `manage_lessons` модалка групи лише для перегляду. Мутації інвалідовують `LESSON_GROUPS_INVALIDATE_KEYS` (усі списки занять, груп і довідник груп).
- Сторінка списку скидається на першу при зміні запиту без ефекту: `{ key, page }` у стані, де `key` — серіалізовані параметри.
- `useTabParam(keys, param = 'tab')` — для будь-якого параметра-перемикача в URL.

### Дані календаря

- `QuerySyncedCalendar view={...} filters search` — контейнер даних: дата й вид з URL (`useCalendarSearchParams`) → `getCalendarRange` (видимі дні; у місяці — разом із крайніми тижнями сусідніх місяців) → `useLessonsQuery(view, params)` → `lessonToCalendarEvent`. Без `page` API віддає весь діапазон.
- Джерело — `source` / `scope` погляду в `LESSONS_VIEWS`: `list` → `/lessons/list` (працює й без токена, ним користується `/schedule`), `my` → `/lessons/my?scope=`, `admin` → `/admin/lessons`. Ключі запитів — `LessonsQueryKey.List | My | Admin`; мутації занять мають інвалідовувати всі три.
- Заняття має одну дату `date` (`getLessonStart`); окремого «перенесення» немає — заняття переносять, редагуючи дату. Бекенд фільтрує й сортує за нею ж. Назви викладачів, груп, курсу, кафедри й типу приходять у самому занятті (`teachers`, `studentGroups`, `lessonGroupName`, `departmentName`, `lessonTypeName`, `disciplineName` + `disciplineDepartmentName`), довідники для показу не потрібні.

### Стан у URL

Стан, яким можна поділитися чи який має пережити перезавантаження, живе в query-параметрах: `useCalendarSearchParams` (`?date=YYYY-MM-DD&view=day|week|month`), `useTabParam(availableKeys)` (`?tab=`, недоступне значення → перша вкладка). Оновлення — `router.replace(..., { scroll: false })`. Компоненти з `useSearchParams` сторінка обгортає в `<Suspense fallback={<Loading />}>`.

## Мультимовність (i18n)

Мови: `uk` (за замовчуванням) і `en` (мова ключів і fallback). Бібліотека — i18next + react-i18next, без префікса мови в URL.

Модуль поділено за середовищем, межу стережуть `import 'server-only'` / `import 'client-only'` (порушення — помилка збірки, а не тихий баг):

| Шар | Файли | Хто імпортує |
|---|---|---|
| спільний | `i18n/config.ts`, `i18n/create-i18n.ts` — чистий i18next, **без react-i18next** | будь-хто |
| server | `i18n/server/index.ts` (`getRequestLocale`, `getServerTranslation`), `i18n/server/resources.ts` (JSON, `pickResources`) | лише серверні компоненти (`app/**/page.tsx`, `layout.tsx`, `generateMetadata`) |
| client | `i18n/client/useLocale.ts`, `i18n/client/i18nRef.ts`, `i18n/client/validation.ts` | лише клієнтський код |

- `react-i18next` (`useTranslation`, `I18nextProvider`) створює React-контекст, тож імпортується **лише** в модулях з `'use client'` (і в хуках, які викликають лише вони). У серверних компонентах тексти — тільки через `getServerTranslation`. Плагін `initReactI18next` не підключаємо: інстанс у дерево передає `I18nProvider`.
- Типи (`TTranslationResources`) з `server/resources` беруться лише через `import type` — він стирається й межу не порушує.

- **Мова запиту** — `getRequestLocale()` (`i18n/server`): cookie `NEXT_LOCALE` → `Accept-Language` → `uk`. Через `cookies()` усі маршрути динамічні.
- `RootLayout` ставить `<html lang>` і передає в `Providers` ресурси лише активної мови й fallback (`pickResources`). `I18nProvider` один раз створює інстанс і виставляє локаль dayjs (`setDayjsLocale`), zod (`z.config(z.locales.uk())`) і `i18nRef`.
- **Перемикання** — `useLocale().setLocale(locale)`: пише cookie і **перезавантажує** сторінку (так само як `AuthAccounts.switchTo`), тож dayjs, zod і тексти завжди однієї мови. UI: `SidebarLanguage` у сайдбарі, `LanguageSwitch` (`components/layout/LanguageSwitch`) на Welcome і `/schedule`.
- **Переклади** — `src/i18n/locales/<uk|en>/<namespace>.json`; namespace на домен (`common`, `errors`, `layout`, `auth`, `ui`, `public`, `validation`, `permissions`, `dictionaries`, `disciplines`, `meetings`, `users`, `lessons`, `export`, `overview`). Новий namespace: JSON в обох мовах + запис у `i18n/server/resources.ts`. Українські ресурси типізовані англійськими: брак ключа валить `tsc`. Ключі типобезпечні (`interfaces/i18n/i18next.d.ts`).
- Множина — суфікси i18next: в `en` `_one` / `_other`, в `uk` `_one` / `_few` / `_many` / `_other`; виклик `t('key', { count, })`.
- **Де брати `t`:**
  - клієнтські компоненти й хуки — `useTranslation('<ns>')`; ключі з інших namespace — `useTranslation(['auth', 'common'])` + `t('common:actions.cancel')`;
  - серверні сторінки й `generateMetadata` — `await getServerTranslation('<ns>')`;
  - код поза React (фабрики колонок, `getErrorMessage`, axios, `getPermissionLabel`) — `getGlobalI18n()` з `i18n/client/i18nRef`.
- **Конфіги** зберігають ключі, а не тексти: `label: 'nav.overview'` (`TNavLabelKey`), `PermissionLabels` → ключі `permissions`, `*.dictionary.ts` — `Record<LoadingState, ParseKeys<'<ns>'>>`, у компоненті `t(dict[state])`. Модульні константи з текстами (колонки таблиць, опції селектів) стають фабриками від `t` або будуються в компоненті (`createLessonColumns(t)`).
- **Фрази цілком**, без склеювання слів у коді (`Add ${itemName}` ламає відмінки в українській): кожна дія має свій ключ (`departments.add`, `departments.delete`). Лічильники — через множину i18next (`t('count', { count, })`), а не `count === 1 ? … : …`.
- **Стиль текстів:** описи (розділів, вкладок, модалок) — розгорнуті, 1–3 речення: що це, на що впливає, обмеження. Підказки полів (`hint`) — коротко, кілька слів. Кожна модалка створення / редагування має `description` і для створення, і для редагування (`form.createDescription` / `form.editDescription`); описи не обіцяють поведінки, якої немає в `api-med-scheduler/docs/domain.md`.
- **Zod-схеми** лишаються модульними константами: повідомлення — `validationError('minChars', { count: 8, })` з `i18n/client/validation.ts` (zod викликає його при кожній перевірці, тож текст поточною мовою). Стандартні повідомлення zod без власного тексту — з `z.locales`.
- **Дати**: локаль dayjs — `uk` / `en-gb` (`DAYJS_LOCALES`); календарю передається `culture`. Назви місяців і днів беріть з dayjs (`format('MMM')`, `getWeekdayLabels()`), а не хардкодом.
- Помилки бекенду перекладаються за кодом (namespace `errors`); `en/errors.json` перевіряється на повноту проти `ErrorCode` у `resources.ts` (`satisfies`).

## Overview (`/dashboard`)

- Сторінка: заголовок з `OverviewRoleSwitch` праворуч від `Heading` (`Tabs collapseLabels`: нижче `sm` лише іконки; є лише з двома ролями; нижчий за рядок заголовка, тож його поява нічого не зсуває), `OverviewStats` (віджет профілю + картки) і `TodayLessons`.
- **Роль сторінки** — `useOverviewRole` (`hooks/overview`): ролі за профілем (`getAvailableOverviewRoles`: `teacher`; `student` з групою), обрана — `usePersistentState`, ключ `overview.profileRole.<userId>`; збережена роль без профілю ігнорується (спершу викладач). Перемикається лише `OverviewRoleSwitch` у шапці й задає сторону віджета, лицьову сторону flip-карток і заняття «Сьогодні».
- **Картки** — `GET /stats/overview` (`StatsService.getOverview`, `useOverviewStatsQuery`: `tz` браузера з `Intl`, `staleTime` 5 хв). Набір — `OVERVIEW_STATS` у `configs/overview-stats.config.tsx`: `kind` `general` (рендер від усієї відповіді) або `personal` (від `personal.teaching` / `personal.studying`), іконка, колір (`primary` / `accent` / `success` / `warning`), i18n-ключі, `status` `active` / `soon`, `mobileOrder` (порядок нижче `md`: персональні першими, CSS `order`); `render` повертає `null` → стан `empty`, `progress` (0…1) — смуга під значенням («Прогрес семестру»: `getSemesterProgress` у `lib/overview.ts` поверх `getSemesterWeekNumber` / `getDaysBetween`). Порядок ролей і їх іконки — `OVERVIEW_ROLES` / `OVERVIEW_ROLE_ICONS` (спершу викладач).
- Сітка (`OverviewStats`): ≤ 360px — 1 колонка, далі 2, від `xl` — 3 (3 × 2); віджет профілю — смуга над сіткою, від `xxl` — колонка 320px праворуч на висоту сітки. Картки `size="adaptive"`: компактні нижче `md` лише через CSS (без хука, тож без гідраційних стрибків).
- `StatCard` — стани `loading` / `ready` / `empty` / `soon` / `error`, фонова іконка картки; з `onClick` стає кнопкою. `size`: `default` / `compact` (менші відступи й іконка, мітка ролі — лише іконка, підрядок готової картки візуально прихований, але лишається для скрінрідерів) / `adaptive`. `FlipStatCard` — дві `StatCard` в одній клітинці гріда (висота за більшою): мишею — переворот на hover, на touch — тап по картці (якщо сторона сама не кнопка) або кнопка ⟲, з клавіатури — та сама кнопка; прихована сторона `inert`; `prefers-reduced-motion` — crossfade. Персональна картка: обидві ролі → flip, одна → лише вона, жодної (`teaching` і `studying` — `null`) → «Немає профілю…».
- **`ProfileWidget`** — дані з `/stats/overview` (кафедра / група, бейджі, проведені / пройдені заняття за місяць і рік) і `useMeQuery` (ПІБ, email, ролі). Сторона — `ProfileFace` з секціями (`ProfileHeader`, `ProfileCompletedStats`; секція позиціюється за `data-section`, тож нова додається рядком у `TeachingProfileSide` / `StudyingProfileSide`). Обидва профілі — 3D-переворот за роллю сторінки (власного перемикача віджет не має; reduced motion — crossfade, висота за більшою стороною), один — лише він, жодного — `AccountProfileSide`. Нижче `md` — компактна смуга (аватар, ПІБ, роль, лише місяць).
- «Наступне заняття»: відлік — `formatTimeUntil` (`lib/overview.ts`, dayjs `relativeTime`), оновлюється раз на хвилину (`useNow`); коли заняття почалось — інвалідація `StatsQueryKey.Overview`. Клік → `useLessonQuery(id)` (`GET /lessons/list/:id`, ключ під `LessonsQueryKey.List`, тож мутації занять його оновлюють) → `LessonDetailsModal`; помилка — toast.
- **Найближче засідання** — `NextMeetingCard` під картками, лише в ролі викладача й лише коли `personal.teaching.nextMeeting` не `null`: час, «Підключитися» (`MeetingJoinLink`), «Деталі» (`GET /meetings/:id` → `MeetingModals`); коли засідання почалось — інвалідація `StatsQueryKey.Overview`.
- **«Мої заняття сьогодні»** — `useLessonsQuery('teaching' | 'study', межі локальної доби)`; список у `Panel variant="muted"` (`min-height` ≈ три рядки); роль — роль сторінки (власних табів секція не має), без жодної ролі — `EmptyState` «немає профілю». Порожній день — `EmptyState` із посиланням на `/dashboard/teaching` / `/dashboard/study`.

## Довідники — розширюються конфігом

Сторінка `/dictionaries` повністю керується `configs/dictionaries.config.tsx` (`IDictionaryConfig<T>`): іконка, дозволи на читання / керування, колонки, `fetchList(params, filters)`, `remove`, `FormModal`, `rowActions`, `relatedQueryKeys`, `Filters` (компонент фільтрів у тулбарі; значення — `TDictionaryFilters`, ідуть другим аргументом у `fetchList` і в ключ запиту). Порядок ключів об'єкта = порядок вкладок. Тексти — у `dictionaries.json` під ключем вкладки: `<key>.title`, `.description`, `.add`, `.edit`, `.delete`, `.empty`, `.confirmDelete` (`{{name}}`), `.created` / `.updated` / `.deleted`, `.form.*`; у конфігу заголовки колонок, `rowActions[].label` і `rowLock.reason` — ключі цього namespace.

- Вкладка семестрів — лише для `admin` (`readPermissions: [ADMIN]`), хоча `GET /semesters*` бекенду доступні будь-якому токену (ними користуються модалка заняття й фільтри); `DeleteDetails` — компонент під текстом підтвердження видалення (семестри: прив'язані заняття).
- **Семестри**: дати — рядки `YYYY-MM-DD`, порівнюються як рядки, без `new Date()`; день заняття — у `Europe/Kyiv` (`lib/semesters.ts`). Збереження форми — спершу `POST /semesters/preview` → `SemesterSaveReview` (перетин блокує, прив'язані заняття поза періодом — попередження, неприв'язані всередині — «Прив'язати»: усі / вибрані / ні → `attachLessons`). Мутації семестрів інвалідовують `SEMESTERS_INVALIDATE_KEYS` (зокрема всі списки занять). Вкладка має перемикач `Таблиця | Календар` (`CalendarView` у конфігу → `?view=`); `SemestersCalendar` (`?scale=year|month`): дні з кольором семестру (палітра `--color-semester-N` за порядком `dateFrom`), канікули заштриховані, легенда з підсвіткою; клітинки мають `data-day` / `data-semester-id`, атрибути й маркери меж додає `getDayProps` / `getDayHandles`. Для `admin` (`canManage` вкладки → `CalendarView`) календар — візуальний редактор (`useSemesterEditor`, чисті обчислення — у `lib/semesters.ts`): виділення вільних днів протягуванням (на touch — після довгого натискання 400 мс, тож свайп прокручує), двома кліками або з клавіатури (roving focus по днях, Enter → стрілки → Enter) → `SemesterFormModal` з `initialPeriod`; клік / Enter по семестру → форма редагування; маркери першого й останнього дня (`touch-action: none` лише на них, ← → / Shift / ↑ ↓, Enter, Esc) тягнуть межу з підказкою «+N днів · M тижнів», спільна межа сусідів рухає обидва; відпускання → `preview` (для спільної межі — два, `mergeSemesterPreviews`) → `SemesterBoundaryReview`: один семестр — `PUT /semesters/:id` з прив'язкою, спільна межа — `PUT /semesters/periods` без неї; скасування чи помилка повертають календар. Форма семестру — період двома кліками на `MultiMonthCalendar`, дні інших семестрів — `disabledDates`, діапазон обрізається перед ними (`clipRangeBySemesters`); `initialPeriod` — дати з календаря. Модалка заняття: селект семестру з «за датою» й автопідстановкою для нового заняття; серії — `semesterMode` (`none` / `fixed` / `by-date`).

## Дисципліни й розділ «Кафедра»

- Дисципліна належить одній кафедрі (`departmentId`, `departmentName`; назва унікальна в межах кафедри): автор (`createdByTeacherId`, лише для показу), склад викладачів з будь-яких кафедр, `lessonsCount`, `materialsCount` (обидва — колонки таблиць дисциплін). Права в домені викладачів дає завідування, не `Permission`: завідувач бачить, створює (кафедра — його), перейменовує, змінює склад і видаляє дисципліни своєї кафедри; чужа — 403 `discipline-forbidden`. UI бере рішення з `canEdit` відповіді (і для видалення).
- Підпис дисципліни поза її кафедрою — «Назва — Кафедра», лише через `formatDisciplineLabel` (`lib/disciplines.ts`): опції фільтра `disciplineIds`, селект дисципліни у формі заняття, `LessonDetails` (зокрема `/schedule`), `LessonsTable`, `WeekLessonsModal`, підказка події календаря. Дані — `departmentName` з `/dictionaries/disciplines` і `/disciplines/usable` (`IDisciplineDictionaryItem`), у занятті — `disciplineDepartmentName`. У xlsx колонку формує сервер.
- `/dashboard/department/disciplines` (`DepartmentDisciplinesSection`, `GET /disciplines`): лише дисципліни моєї кафедри, пошук, пагінація; не завідувач — заглушка `noAccess`. Адмін — вкладка `disciplines` на `/dashboard/dictionaries` (`/admin/disciplines`, `read/manage_disciplines`, `canEdit` завжди `true`): колонка «Кафедра», фільтр `departmentIds` (`Filters` у конфігу вкладки → `DisciplinesFilters`), у формі створення — обов'язковий селект кафедри, при редагуванні кафедра лише показується. Кафедру з дисциплінами бекенд не видаляє (409 `department-has-disciplines`, `params.count`).
- Обидва місця ділять `components/disciplines/*`: `DisciplineFormModal source` (назва + склад, в адмінці при створенні ще й кафедра; при редагуванні — `PUT` назви й `PUT …/teachers` лише для змінених частин), `DisciplineTeachersField`, `DisciplineDeleteWarning` («N занять залишаться без дисципліни», «M матеріалів буде відв'язано, а не видалено» у підтвердженні видалення), `DisciplineTeachersCell`. Тексти — namespace `disciplines`; вкладка довідника — ще й `dictionaries:disciplines.*`.
- **Навчальні матеріали — бібліотека викладача** (`IMaterial` = `MaterialItem` контракту: `title`, `url` лише `https:`, `description`, автор, `canEdit`, `links { disciplines, lessons, meetings }`, `hiddenLinksCount`). Матеріал не належить дисципліні: це власний ресурс викладача з необов'язковими зв'язками багато-до-багатьох із дисциплінами, заняттями й засіданнями; видалення сутності прибирає лише зв'язок. Бачить автор і викладачі, пов'язані з будь-якою прив'язаною сутністю; студенти — ні. Редагує й видаляє лише автор (`canEdit`). «Прив'язати» — хто бачить матеріал і може редагувати ціль; «Відв'язати» — за `canUnlink` кожного зв'язку. Права вирішує сервер, UI лише ховає недоступне й показує помилки за кодом (`material-link-forbidden`, `material-link-not-found`, `material-links-limit-reached`).
  - Два джерела — `TMaterialsSource`: `teacher` (`MaterialsService`, `/materials*`) і `admin` (`AdminMaterialsService`, `/admin/materials*`); мутації вибирають сервіс через `MATERIALS_SERVICES` (`lib/materials.ts`, там же `isLinkedTo` / `canUnlinkFrom`). Списки: `useMaterialsQuery`, `useAdminMaterialsQuery`, за сутністю — `useTargetMaterialsQuery` (`GET /disciplines|lessons|meetings/:id/materials`). Мутації (`hooks/mutations/materials`: збереження з опційним `link`, видалення, прив'язка, відв'язка) інвалідують `MATERIALS_INVALIDATE_KEYS` (усі списки матеріалів, обидві таблиці дисциплін — `materialsCount`, списки засідань).
  - `/dashboard/materials` (`MaterialsSection`, лише профіль викладача): пошук і «Усі доступні / Мої» в тулбарі, фільтри дисциплін (`/dictionaries/disciplines`) і «Без зв'язків» — у `MaterialsFiltersModal`, пагінація; `MaterialItem` із чипами зв'язків (`MaterialLinks`), «Прив'язати» (`MaterialLinkModal`: дисципліна з `/disciplines/usable`, засідання з `/meetings/created` із пошуком), створення / редагування / видалення (`MaterialFormModal`: zod title 1–200, url — `toSafeExternalHref`, description ≤ 2000).
  - `RelatedMaterials target canEdit` — спільний блок керування «Пов'язаними матеріалами»: дисципліна (`DisciplineMaterialsModal`, дія «Матеріали» на `/department/disciplines`) і `RelatedMaterialsModal` (`SideModal`). У деталях заняття й засідання — компактна `LinkedMaterialsSection target subject canEdit` (список `MaterialsCompactList`: назва-посилання + hostname), редагування — олівцем у заголовку секції, що відкриває `RelatedMaterialsModal`. Заняття (`LessonDetails`) — лише коли `lesson.canEdit`, є профіль викладача і не `hideMaterials` (в адмін-панелі занять блок прихований); засідання — для `source=teacher` (олівець за `canEdit`), в адмінці — `MaterialsCompactList` з назв `meeting.materials`. Дії: «Створити й прив'язати» (`POST /materials` з `link`), «Прив'язати з бібліотеки» (`MaterialsPickerModal` → `GET /materials?notLinkedToType&notLinkedToId`), «Відв'язати».
  - Адмінка — `/dashboard/admin/materials` (`AdminMaterialsSection`, `read/manage_materials` через `ACCESS.materials`): таблиця, пошук у тулбарі, фільтри в `MaterialsFiltersModal` (автор, кафедра автора, дисципліна, «без автора», «без зв'язків»; початковий `disciplineIds` — з `?disciplineIds=`), редагування й видалення за `canEdit`, зв'язки в `MaterialLinkModal` (без `manage_materials` — лише перегляд). Кількість матеріалів у довіднику дисциплін — посилання сюди з фільтром дисципліни (`DisciplineMaterialsCountCell`).
  - Безпека посилань: `href` — лише з `toSafeExternalHref` (`lib/external-links.ts`: `https:`, без логіна / пароля, без пробілів, керівних символів і `\`, ≤ 2048), інакше назва текстом; `<a target="_blank" rel="noopener noreferrer">` (`MaterialLink`), поруч `hostname` у punycode без декодування. `title` / `description` — лише текст; без iframe, прев'ю, favicon. Тексти — namespace `materials`.
- Мутації інвалідують `DISCIPLINES_INVALIDATE_KEYS` (обидві таблиці, `usable`, `my`, довідник); перейменування й видалення — `DISCIPLINE_LESSONS_INVALIDATE_KEYS` (ще й усі списки занять, у них `disciplineName`). Мутації занять таблиць дисциплін не інвалідують (`lessonsCount` оновиться за `staleTime`).

## Засідання

- Окрема від занять сутність (`IMeeting`: `title`, `date`, `duration`, `meetingUrl`, `notes`, `departments`, `teachers`, `materials` — `{ id, title }[]`, повні дані — `GET /meetings/:id/materials`, `canEdit`), **лише для профілів викладачів**: бачать автор, вибрані викладачі й викладачі вибраних кафедр (кафедра рахується під час читання); решті — 404 `meeting-not-found`. Створює завідувач будь-якої кафедри, редагує й видаляє автор (`canEdit`); адмінка — `read/manage_meetings` (`ACCESS.meetings`, `canEdit` лише з `manage_*`).
- Джерело — `TMeetingsSource` (`teacher` → `/meetings`, `admin` → `/admin/meetings`; `MEETINGS_SERVICES` у `lib/meetings.ts`).
- **Календар** — лише погляд з `showsMeetings` у `LESSONS_VIEWS` (зараз `teaching`): `QuerySyncedCalendar` окремо тягне `GET /meetings/my?from&to` за тим самим діапазоном, `LessonsCalendar` додає події типу `meeting` (`meetingToCalendarEvent`: свій колір `event-meeting` у `_calendar.scss` та іконка `ICalendarEvent.icon`); клік → `MeetingModals`. На `/schedule`, `/study`, `/lessons`, `/department/schedule`, в адмінці занять, `WeekLessonsModal` і експорті засідань немає.
- `MeetingModals source state onChange` — деталі (`MeetingDetailsModal`: час, учасники, нотатки текстом, блок «Пов'язані матеріали» — `LinkedMaterialsSection` для `teacher`, в адмінці лише назви з `meeting.materials`; засідання для деталей і форми беруть свіжим через `useMeetingQuery`, щоб форма не затерла щойно прив'язані матеріали), форма (`MeetingFormModal`, форма монтується заново на кожне відкриття) і підтвердження видалення; батько тримає `{ modal, meeting }`.
- «Підключитися» — лише `MeetingJoinLink`: `href` з `toSafeExternalHref`, `target="_blank" rel="noopener noreferrer"`, поруч `hostname` у punycode; небезпечне посилання — текст без посилання.
- Форма: назва 1–200, початок, тривалість 5–1440, посилання (zod через `toSafeExternalHref` + попередження про особисті кімнати), нотатки ≤ 10000, кафедри (`/dictionaries/departments`) і викладачі (`/dictionaries/teachers`) — хоча б хтось (помилка на `teacherIds`, як `meeting-participants-required`), матеріали ≤ 100 (`MeetingMaterialsField`: чекбокси з бібліотеки через `MaterialsPicker` — у домені викладачів `GET /materials`, в адмінці `/admin/materials`; без затвердження: один матеріал може бути на багатьох засіданнях; вибрані — списком з назвами, поточні — з `meeting.materials`). Поля форми названі як у DTO, тож серверні помилки лягають біля полів.
- `/dashboard/department/meetings` (`DepartmentMeetingsSection`, лише завідувач): `GET /meetings/created`, пошук, пагінація. `/dashboard/admin/meetings` (`AdminMeetingsSection`): пошук у тулбарі, період і кафедри — у `MeetingsFiltersModal`, колонка автора.
- Матеріали засідання — «пов'язані», без затвердження (`approvedAt` немає).
- Мутації засідань інвалідують `MEETINGS_INVALIDATE_KEYS` (усі списки засідань, списки матеріалів — зв'язки із засіданнями, `StatsQueryKey.Overview` — `nextMeeting`); мутації матеріалів — ще й списки засідань (`MEETING_LIST_KEYS`, у них `materials`).

Новий довідник:
1. `interfaces/dictionaries/<x>.ts` — `I<X>`, `I<X>Payload`, `I<X>Response`.
2. `lib/services/<x>.service.ts` + `<X>QueryKey`.
3. `components/dictionaries/forms/<X>FormModal/` — `index.tsx` + `<x>.scheme.ts`; оболонка — `DictionaryModal`, пропси — `IDictionaryFormModalProps<I<X>>` (`item: null` = створення).
4. Запис `defineDictionary<I<X>>({...})` у `dictionariesConfig` + тексти `<key>.*` в обох `dictionaries.json`.
5. Кастомні клітинки — `components/dictionaries/cells/`.

## Форми

- `react-hook-form` + `zodResolver`; схема — `<name>.scheme.ts` поруч з модалкою, тип `T<Name>Form = z.infer<typeof schema>`; `mode: 'onTouched'`.
- Кожне поле — базовий компонент (`Input`, `Textarea`, `Select`, …) + тонка `Form*`-обгортка через `useFormInputProps` / `useController`; пропси обох — в `interfaces/ui/*.d.ts`. `Textarea` має `maxRows` (росте з вмістом до N рядків). `MultiSelect` має `lockedValues` — завжди вибрані значення, які не можна зняти чи очистити. Дата / дата й час — `FormDateTimeField` (значення — `Date`; `withTime` додає колонку годин і хвилин біля календаря `DatePicker`). Випадні панелі (список `Select` / `MultiSelect`, панель `DateTimeField`) — `useFloatingPanel`: портал у `body`, `position: fixed` від поля, вниз або вгору (де більше місця, з обмеженням висоти), тож модалки їх не обрізають і не розтягують; закриваються кліком поза полем і панеллю, Escape (раніше за модалку) і будь-якою прокруткою поза панеллю. Позицію хук ставить прямо на елемент, тож панель без `style`-пропа і в CSS `position: fixed; visibility: hidden`. Нативні `type="date" / "time"` у нових формах не використовуй. Сітка днів місяця — `MonthGrid` (`lib/calendar-grid.ts`), спільна для `DatePicker` і `MultiMonthCalendar`. У `MultiMonthCalendar` вибрані дні підряд показуються діапазоном (`joinSelectedDays`; сусідами вважаються календарні дні, тож діапазон тягнеться через межу тижня й місяця: суцільні крайні дні, між ними нижча світла смуга; це лише вигляд — кожен день вибраний окремо; смуга й край — псевдоелементи `::before` / `::after`, бо фон самої кнопки лягав би під смугу), а сітка доповнюється днями сусідніх місяців на суцільному світлому фоні (`shadeOutsideDays`), крім тих місяців, що вже показані в іншій половині (`isOutsideDayHidden`): розворот A | B доповнюється A−1 зліва і B+1 справа.
- Поля — лише `Form*`-обгортки з `components/ui` (`FormInput`, `FormSelect`, `FormMultiSelect`, `FormSwitch`, `FormCheckboxGroup`, `FormTextarea`, `FormPasswordInput`). Вони беруть контекст форми через `useFormInputProps` і показують помилки за спільними правилами. Generic поля: `<FormInput<TForm> name="..." />`.
- `toFormValues(item)` мапить сутність у значення форми; при відкритті модалки викликається `methods.reset(toFormValues(item))` + `mutation.reset()`.
- Порожній селект — `''`, у payload перетворюється на `null` / пропуск.
- Щільні форми (форма заняття): `hideErrorMessage` на **всіх** полях, щоб вони однаково не займали місця під текст помилки; поле з помилкою лише червоніє, а `handleSubmit(onValid, onInvalid)` показує першу помилку toast-ом (див. `LessonForm`). Помилки сервера таких полів однаково видно: банер форми перелічує всі тексти.

## Модалки

Окремий skill: [.claude/skills/frontend-modals/SKILL.md](.claude/skills/frontend-modals/SKILL.md). Коротко: лише базові `ui/Modal` (центрована, `size` sm / md / lg) або `ui/SideModal` (бічна панель справа на всю висоту, `size` sm / md / lg / xl — для фільтрів і форм із багатьма селектами) з композицією `FormBody → Header → Content → Footer`, пропси `extends IModalBaseProps`, відкритість контролює батько. Модалки можна відкривати одна з одної (портал у `body`, нова — зверху): `useModalDismiss` веде стек, тож Escape закриває лише верхню, а прокрутка сторінки повертається, коли закрита остання. `ConfirmModal` рендерить `children` під описом (напр. перемикач). Окремий чекбокс — `ui/Checkbox` (з `indeterminate`). Щоб під час анімації закриття модалка не втрачала вміст, `item` зберігай у стані і після закриття (`{ isOpen, item }` у `UsersSection`).

## Компоненти та код-стиль

- Папка на компонент: `Name/index.tsx` + `styles.module.scss`; підкомпоненти — у `Name/components/` або сусідніх папках (`cells/`, `forms/`).
- Компонент — стрілкова функція, `const X = (...) => {}` + `export default X`. `'use client'` — у кожному компоненті з хуками / подіями. Сторінки в `app/` лишаються серверними і лише компонують клієнтські секції.
- Типи: інтерфейси з префіксом `I`, типи-аліаси з `T`, enum-и в PascalCase. Пропси лежать в `interfaces/<domain>/`, а не в файлі компонента. Імпорт типів — `import type`.
- Імпорти через `@/`; стилі імпортуються останніми: `import styles from './styles.module.scss'`.
- Кома після останнього елемента навіть в однорядкових об'єктах: `{ page, pageSize, }`, `const { data, } = ...`.
- Константи модуля — `UPPER_SNAKE_CASE` угорі файлу (`READ_PERMISSIONS`, `PAGE_SIZE`).
- Коментарі — `.claude/rules/comments.md`.
- Тексти UI — лише через i18n (див. «Мультимовність»), без хардкоду в JSX. Тексти кнопок, що залежать від стану мутації, — у `configs/<domain>.dictionary.ts` як `Record<LoadingState, ParseKeys<'<ns>'>>`. Назви `LoadingState.Ide` / `Pendding` — історичні опечатки, не перейменовуй точково.
- Класи: `cn(...)` (clsx + tailwind-merge).
- Дати — `dayjs` з `@/lib/dayjs` (локаль за мовою: `uk` / `en-gb`, тиждень з понеділка). Частина файлів імпортує `'dayjs'` напряму — у новому коді бери `@/lib/dayjs`.

## Стилі

- SCSS-модулі на CSS-змінних із `styles/abstracts`: `--color-*` (primary, secondary, accent, neutral, error / success…), `--radius-*`, `--shadow-*`, `--text-*`, `--font-weight-*`. Хардкод кольорів не допускається.
- Адаптивність mobile-first: `@use '<відносний шлях>/styles/abstracts/mixins' as *;` → `@include mq('md') { ... }`. Брейкпоінти: xs 361 (ширше за 360px-телефон), sm 576, md 768, lg 992, xl 1200, xxl 1440 (у JS — `configs/breakpoints.config.ts`, `useMediaQuery`).
- Імена класів — kebab-case, звертання `styles['nav-container']`.
- Tailwind підключений, але використовується лише для дрібних утиліт (`flex-1`). Верстку пиши в SCSS.
- Скролбар один на весь застосунок — `styles/base/_scrollbar.scss` (6px, прозора доріжка, сірий повзунок; `::-webkit-scrollbar` для Chromium / Safari, `scrollbar-width` / `-color` лише там, де webkit-варіанта немає). Локально `scrollbar-width` не задавай: у Chromium він вимикає глобальний вигляд. Виняток — `none`, щоб сховати скролбар (тоді ще `&::-webkit-scrollbar { display: none; }` для Safari, див. `Tabs`).
- Глобальні стилі сторонніх бібліотек — `styles/vendors/` (наприклад, `_calendar.scss` для react-big-calendar), а не `:global` у модулях.

## Поточний стан і пастки

- Видалення занять підключене лише в адмінці, у модалці групи (`POST /admin/lessons/delete`); у доменах викладачів його немає.
- Welcome поки без контенту. Перемикач «мої / усі заняття» в секції «Сьогодні» і бейджі / досягнення у віджеті профілю — наступні етапи.
- `RequireAuth` рендерить children завжди і лише накриває їх оверлеєм, тож сторінки дашборду монтуються і для гостя на мить до редіректу.
- `Button` приймає проп `size`, але стилів розмірів для нього немає: проп нічого не змінює.
- `Input` показує текст помилки під полем лише з `hideHintOnError` (умова `showError && !isHintHidden`); за замовчуванням видно тільки червону рамку й підпис. `Textarea` і `Select` текст помилки показують.
- Docker-образ запускає `.next/standalone/server.js` (`output: 'standalone'` у `next.config.ts`). `NEXT_PUBLIC_API_URL` вшивається під час `next build`, тож його треба передавати на етапі збірки образу, а не запуску.
- Локаль dayjs глобальна: на сервері її виставляє `I18nProvider` на кожен рендер, тож паралельні SSR-запити різними мовами теоретично можуть перехопити одне одного. Календар від цього захищений (`culture`); у новому коді, що форматує дати під час SSR, за потреби передавайте локаль явно (`dayjs(x).locale(...)`).
- `queryClient`: глобальний обробник є лише для мутацій (`MutationCache`); помилки запитів (`useQuery`) показують компоненти самі.
