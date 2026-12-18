# Інвентар `src/components/ui`

Оновлюй при додаванні / видаленні компонента чи суттєвого пропа. Пропси — `src/interfaces/ui/*.d.ts`.

## Дії та структура

| Компонент | Призначення | Ключові пропи / нотатки |
|---|---|---|
| `Button` | кнопка | `variant`: primary / secondary / ghost / danger / success; `isLoading`, `leftIcon`, `rightIcon`. `size` оголошений, але **без стилів** |
| `FiltersButton` | кнопка «Фільтри» тулбара, що відкриває `SideModal` фільтрів | `count` — застосовані фільтри: бейдж і `primary` при > 0; текст — `children` |
| `headings/Heading`, `headings/SubHeading` | заголовки сторінок і секцій | `level` 1–6 |
| `Tabs` | вкладки | `items: ITabItem[]` (`icon`, `isDisabled` + `disabledReason` — підказка `title`; вимкнений таб `aria-disabled` і не викликає `onChange`), `value`, `onChange`, `variant`: tiles / underline, `isStretched` — таби ділять ширину порівну; `collapseLabels` — нижче `sm` пункти з іконкою показують лише її (підпис — `title` і для скрінрідерів); `aria-label` списку; стан у URL — `useTabParam` |
| `IconButton` | квадратна кнопка 32px лише з іконкою (дія в заголовку секції, рядку списку) | обов'язковий `aria-label` (він же `title`, якщо не задано), `tone`: default / danger |
| `DetailSection` | секція перегляду деталей: підпис-заголовок з іконкою, дії праворуч, вміст | `label`, `icon`, `actions`; рендерить `<section>` |
| `TagList` | список коротких назв плашками з переносом рядків (викладачі, групи, кафедри) | `items: { key, label }[]` |
| `Collapse` | анімоване розгортання | `isOpen` |
| `Panel` | рамка-область для блоку контенту (список, стан); на телефонах — менший відступ і радіус | `variant`: surface (фон картки + тінь) / muted (приглушений фон, для списків карток усередині); висоту (`min-height`) задає місце вживання |
| `EmptyState` | центрований плейсхолдер «нічого показати» з ілюстрацією (іконка в колі з кільцями) | `icon`, `title`, `description`, `action`; як `Loading`, заповнює вільне місце flex-батька |
| `Avatar` | ініціали користувача (перші літери двох слів) | `name`, `size` sm / md / lg; пропси поки оголошені в самому файлі, а не в `interfaces/ui` |
| `Loading` | спінер сторінки / секції | fallback для `Suspense` |
| `Pagination` | пагінація | `page`, `pageSize`, `total`, `onChange`; зазвичай через `Table pagination` |

## Поля (база → Form-обгортка)

| База | Form-обгортка | Нотатки |
|---|---|---|
| `Input` | `FormInput` | `icon` + `onIconClick` + `iconLabel`; текст помилки лише з `hideHintOnError` |
| `PasswordInput` | `FormPasswordInput` | `canReveal`, керована / некерована видимість |
| `Textarea` | `FormTextarea` | `maxRows` — росте до N рядків |
| `Select` | `FormSelect` | `options: ISelectOption[]`, пошук, `showOptionalFlag`; панель через `useFloatingPanel` |
| `MultiSelect` | `FormMultiSelect` | `lockedValues` — завжди вибрані, не знімаються |
| `Switch` | `FormSwitch` | `checked`, `onChange(checked)` |
| `Checkbox` | — (група: `FormCheckboxGroup`) | `indeterminate` |
| `DateTimeField` | `FormDateTimeField` | значення `Date`; `withTime` додає `TimePicker` біля `DatePicker` |
| `DatePicker` | — | `mode` day / week / month; рівні days / months / years; `embedded` |
| `TimePicker` | — | `minuteStep` |

Нативні `type="date" | "time"` не використовуються.

## Календарі

| Компонент | Призначення |
|---|---|
| `Calendar` (+ `CalendarToolbar`) | обгортка react-big-calendar: `events: ICalendarEvent[]` (`type` → клас `event-<type>` з кольором, `meeting` — колір warning; `icon` — мала іконка перед назвою; `category` — короткий вид події поруч із часом і в підказці), `view`, `onSlotSelect`, `renderEvent`; глобальні стилі — `styles/vendors/_calendar.scss` |
| `MonthGrid` | сітка днів місяця (`lib/calendar-grid.ts`), спільна для `DatePicker` і `MultiMonthCalendar`; `renderDay` замінює клітинку дня цілком (календар семестрів), `renderWeekLabel` додає колонку підписів рядків |
| `MultiMonthCalendar` | два місяці поруч, вибір днів, діапазони (`joinSelectedDays`), дні сусідніх місяців; `lockedDates` — вибрані й незнімні, `disabledDates` — недоступні й не вибрані |

## Оверлеї

| Компонент | Призначення |
|---|---|
| `Modal` | центрована: `size` sm / md / lg; `Modal.FormBody / Header / Content / Footer`; `Header actions`. `FormBody` з `methods` — стан помилки запиту (`root.server`): червона смуга модалки (`:has(form[data-state='error'])`), shake, фокус на перше невалідне поле; `Footer` у формі сам показує `FormError` |
| `SideModal` | бічна панель: `size` sm / md / lg / xl; ті самі частини |
| `FormError` | банер помилки запиту форми (`root.server`, див. `applyServerErrors`): текст і список, «Спробувати ще раз» для мережі / 5xx; уже вбудований у `Modal.Footer`, окремо — лише у формі поза модалкою (`ResetPasswordForm`) |

Спільні хуки: `useFloatingPanel` (випадні панелі), `useModalDismiss` (стек модалок, Escape, блок прокрутки), `useOnClickOutside`.

## Таблиця

| Компонент | Нотатки |
|---|---|
| `Table` | `columns: ITableColumn[]`, `actions`, `rowKey`, `rowLock` (замочок + причина), `rowSize` sm / md / lg, `pageSize` + `pagination`, `onRowClick`, скелетон |
| `Table/selectColumn` | `createSelectColumn` — колонка чекбоксів для масових дій |
