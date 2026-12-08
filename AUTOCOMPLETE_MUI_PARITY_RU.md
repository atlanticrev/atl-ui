# Поведенческий аудит vanilla Autocomplete относительно MUI

Дата исследования: 17 августа 2026 года.

Эталон: Material UI `Autocomplete` 9.3.1.

Область проверки: только vanilla Web Component `alt-autocomplete` из
`packages/atl-ui-vanilla`. Проверялся только поддерживаемый vanilla-контракт.
Визуальное оформление и различия DOM-структуры не считаются проблемами сами по себе. Сравниваются
пользовательское поведение, состояния, focus/blur lifecycle, клавиатура, события и доступность.

Источники MUI:

- [Autocomplete API](https://mui.com/material-ui/api/autocomplete/)
- [Autocomplete API](https://mui.com/material-ui/api/autocomplete/)
- [Autocomplete.js v9.3.1](https://github.com/mui/material-ui/blob/v9.3.1/packages/mui-material/src/Autocomplete/Autocomplete.js)
- опубликованный пакет `@mui/material@9.3.1`, включая `useAutocomplete`

## Резюме

Vanilla-компонент совпадает с MUI по базовой модели autocomplete, но полной поведенческой
совместимости пока нет. Основные проблемы:

1. `readonly` не блокирует открытие и выбор варианта.
2. После выбора мышью input теряет focus.
3. Четыре поведения по умолчанию противоположны MUI: `openOnFocus`, `autoHighlight`,
   `clearOnEscape` и закрытие multiple после выбора.
4. Нет MUI mouse-down/click state machine для input, root и label-зоны.
5. Клавиатурная модель совпадает только частично.
6. FreeSolo, multiple tags и ARIA empty-state существенно отличаются.
7. Значительная часть поведенческих режимов MUI отсутствует.

Формовый carrier, light DOM и top-layer popup являются намеренными архитектурными отличиями
vanilla-пакета и не считаются дефектами parity.

## Исходный чек-лист

| Сценарий | Vanilla | Вывод |
| --- | --- | --- |
| Набор непустого текста при закрытом popup открывает его | Каждый `input` запрашивает открытие | Совпадает |
| Blur закрывает dropdown | При переходе фокуса наружу закрывает | Частично: отдельного `blur`-обработчика нет |
| Повторное открытие не работает «через раз» | Open-state идемпотентный, skip-флага нет | Совпадает |
| Клик по открытому полю со значением не закрывает dropdown | Не закрывает | Совпадает по результату |
| Клик по root при показанной clear icon не тогглит dropdown | Не тогглит | Совпадает по результату |
| Клик по самому `<input>` не мешает каретке | Не мешает | Совпадает |
| Label-zone вызывает `preventDefault()` при сфокусированном поле | Эквивалентного обработчика нет | Не совпадает |
| Floating label нельзя выделить перетаскиванием | `user-select: none` отсутствует | Не совпадает в autocomplete, input и select |

Typing открывает popup в
[`autocomplete-actions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-actions.ts).
Open-state не содержит `skipNextOpen` и игнорирует повторный запрос того же состояния в
[`open-state.ts`](packages/atl-ui-vanilla/src/controllers/open-state.ts).

### Важное уточнение про клики

MUI обрабатывает `mousedown` самого input/root и выполняет следующую state machine:

- закрытое поле открывается;
- открытое пустое поле закрывается;
- открытое поле со значением не закрывается;
- при клике по label-зоне предотвращается browser blur/refocus цикл;
- клик по самому input не блокирует штатную установку каретки.

Vanilla в основном полагается на событие `focus`. Поэтому:

- первый клик после получения нового focus открывает popup;
- повторный клик по пустому открытому полю его не закрывает;
- после закрытия через Escape input остаётся сфокусированным, и следующий клик по нему не открывает popup;
- клик по label может породить browser blur/refocus lifecycle, даже если визуально поле осталось
  сфокусированным.

## Критические расхождения

### 1. Readonly можно изменить

В MUI readonly input можно сфокусировать, но popup не отображается и значение нельзя изменить.

В живой проверке vanilla readonly autocomplete открылся, а выбор варианта изменил значение с
`linear` на `figma`.

Причины:

- `onSelect` не проверяет `readonly` в
  [`autocomplete-actions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-actions.ts);
- trigger проверяет только `disabled`;
- показ popup блокируется только для `disabled` в
  [`autocomplete-attributes.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-attributes.ts).

Это противоречит собственной документации
[`select-autocomplete.md`](packages/atl-ui-vanilla/docs/select-autocomplete.md), где readonly должен
сохранять focus, но блокировать изменение значения.

### 2. После выбора мышью теряется focus

MUI предотвращает `mousedown` на listbox, поэтому после выбора input остаётся сфокусированным.
В живом MUI demo выбор закрывал popup, но сохранял focus input.

В vanilla input теряет focus после выбора мышью и в single, и в multiple. Для trigger и clear
`pointerdown.preventDefault()` существует, а для списка вариантов — нет:

- [`autocomplete-interactions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-interactions.ts)
- [`dropdown-interactions.ts`](packages/atl-ui-vanilla/src/components/dropdown/dropdown-interactions.ts)

Дополнительно listbox имеет `tabIndex=0`, а варианты — `tabIndex=-1`. В результате dropdown смешивает
focusable-listbox и `aria-activedescendant` модели:

- [`dropdown-dom.ts`](packages/atl-ui-vanilla/src/components/dropdown/dropdown-dom.ts)
- [`option-view.ts`](packages/atl-ui-vanilla/src/components/select/option-view.ts)

### 3. Несовпадающие defaults

| Поведение по умолчанию | MUI 9.3.1 | Vanilla |
| --- | --- | --- |
| `openOnFocus` | `false` | `true` |
| `autoHighlight` | `false` | Всегда активен selected или первый enabled вариант |
| `clearOnEscape` | `false` | `true` |
| Закрытие после выбора в multiple | Закрывает | Остаётся открытым |
| `blurOnSelect` | `false`, input сохраняет focus | При mouse selection input фактически теряет focus |

Реализация vanilla:

- fallback `open-on-focus=true` —
  [`autocomplete-actions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-actions.ts);
- активный вариант всегда восстанавливается из selected/first enabled —
  [`model.ts`](packages/atl-ui-vanilla/src/components/select/model.ts);
- fallback `clear-on-escape=true` —
  [`autocomplete-actions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-actions.ts);
- multiple не закрывается по умолчанию — там же.

Живая проверка показала:

- focus без клика: MUI закрыт, vanilla открыт;
- открытие пустого MUI: нет `aria-activedescendant`, vanilla сразу активирует первый option;
- второй Escape: MUI сохраняет значение, vanilla очищает;
- выбор в multiple: MUI закрывает popup и сохраняет focus, vanilla оставляет popup открытым, но теряет focus.

### 4. Blur реализован только частично

MUI слушает непосредственный `blur` input и закрывает popup, восстанавливает query или выполняет
`autoSelect` в зависимости от режима.

Vanilla слушает `focus` input и глобальный `focusin` документа:
[`autocomplete-interactions.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-interactions.ts).
Обычный Tab или переход на другой focusable control закрывает popup, однако отсутствуют:

- непосредственная реакция на `input.blur()`;
- MUI-защита от blur при взаимодействии со scrollbar/listbox;
- window blur/focus guard, предотвращающий нежелательное повторное открытие;
- `autoSelect` на blur.

## Клавиатура

Поддерживаются Arrow, Enter, Escape, Tab, Home/End, Page Up/Down и IME guard:
[`autocomplete-keyboard.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-keyboard.ts).

Совпадает:

- Arrow открывает dropdown и перемещает активный вариант;
- Enter выбирает активный вариант;
- Escape сначала закрывает popup;
- Tab закрывает popup и продолжает переход focus;
- IME composition не подтверждает значение преждевременно;
- disabled options пропускаются;
- list wrap по умолчанию разрешён.

Не совпадает:

- из-за заранее активного первого пункта первый `ArrowDown` может сразу перейти ко второму;
- Page Up/Down выполнен пятью циклическими шагами, поэтому на коротком списке может обернуться через край;
- MUI перемещает Page Up/Down на 5 и ограничивает индекс краем;
- Home/End в MUI по умолчанию не перехватываются в freeSolo, vanilla перехватывает;
- нет `includeInputInList`;
- нельзя отключить wrapping;
- нельзя разрешить keyboard focus disabled options;
- нет mouse/touch highlight;
- нет сброса mouse highlight при уходе указателя;
- отсутствует аналог `event.defaultMuiPrevented` для отмены встроенной обработки клавиши.

## FreeSolo

По умолчанию MUI freeSolo:

- скрывает popup indicator;
- не показывает popup с `No options`, когда совпадений нет;
- использует `aria-autocomplete="list"`, пока отдельно не включён inline autocomplete;
- сохраняет пользовательский текст на blur;
- не перехватывает Home/End как навигацию списка.

Vanilla:

- всегда создаёт trigger в
  [`autocomplete-dom.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-dom.ts);
- показывает listbox с `No results found`;
- выставляет `aria-autocomplete="both"`, хотя inline completion не реализован, в
  [`autocomplete-view.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-view.ts);
- сохраняет пользовательский текст на blur — это совпадает;
- перехватывает Home/End.

В браузерной проверке у MUI после строки без совпадений не было ни popup button, ни listbox. Vanilla
оставил trigger, `aria-expanded="true"` и пустой listbox.

## Multiple

Совпадает:

- хранение массива уникальных values;
- повторный выбор снимает выбранный вариант;
- событие различает select/remove;
- hidden native carrier отправляет все значения через FormData.

Не совпадает:

- MUI по умолчанию закрывается после каждого выбора; vanilla остаётся открытым;
- MUI сохраняет focus input; vanilla теряет его при mouse selection;
- в MUI выбранные items участвуют в keyboard/focus модели;
- ArrowLeft/ArrowRight перемещает focus между выбранными tags/items;
- Backspace удаляет последний item;
- Delete удаляет сфокусированный item;
- каждый item имеет remove action;
- readonly отключает удаление;
- поддерживаются fixed tags и ограничение отображаемых tags;
- MUI не закрывается при выборе с Ctrl/Cmd, даже если обычный выбор закрывает; vanilla modifier не учитывает.

Vanilla хранит multiple state и позволяет снять выбор из списка, но отдельной модели выбранных items
нет. Существующий тест закрепляет несовпадающий default «multiple selection without closing»:
[`autocomplete-composition.test.ts`](packages/atl-ui-vanilla/tests/components/autocomplete-composition.test.ts).

## Фильтрация и options

| Правило | MUI | Vanilla |
| --- | --- | --- |
| Регистр | Игнорируется | Игнорируется |
| Диакритика | Игнорируется | Учитывается |
| Пробелы по краям query | По умолчанию сохраняются | Всегда обрезаются |
| Искомое содержимое | Label | Label и description |
| `matchFrom` | `any` или `start` | Только `includes` |
| Лимит результатов | Поддерживается | Нет |
| Пользовательский stringify | Поддерживается | Нет |
| Пользовательский predicate | Поддерживается | Поддерживается |

Vanilla-фильтр находится в
[`autocomplete-options.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-options.ts).

MUI принимает строки и произвольные option objects с `getOptionLabel`, `getOptionKey` и
`isOptionEqualToValue`. Vanilla использует собственный объект option со строковым `value` и удаляет
дубликаты по `value`:
[`options.ts`](packages/atl-ui-vanilla/src/components/select/options.ts).

Отсутствуют:

- `filterSelectedOptions`;
- `groupBy`;
- встроенный результат-limit;
- встроенная virtualization для больших списков;
- полноценная infinite-scroll модель с сохранением highlight/scroll при append.

Асинхронная загрузка в целом возможна через обновление `options`, `loading` и `alt-open-change`.

## Empty/loading и ARIA

Совпадает:

- native input имеет `role="combobox"`;
- есть связь input/listbox через `aria-controls`;
- options используют `role="option"`, `aria-selected` и `aria-disabled`;
- browser autocomplete выключен;
- loading text показывается, когда нет доступных вариантов.

Не совпадает:

- MUI при отсутствии вариантов показывает status-содержимое, но активного listbox нет и combobox имеет
  `aria-expanded="false"`;
- vanilla сохраняет настоящий listbox с empty-option и `aria-expanded="true"`;
- freeSolo ошибочно сообщает `aria-autocomplete="both"` без inline completion;
- listbox vanilla получает общее accessible name `Options`, а не имя label autocomplete;
- focus после pointer selection переходит с input на listbox/option вместо сохранения active-descendant модели.

Отрисовка empty state находится в:

- [`dropdown-dom.ts`](packages/atl-ui-vanilla/src/components/dropdown/dropdown-dom.ts)
- [`dropdown-view.ts`](packages/atl-ui-vanilla/src/components/dropdown/dropdown-view.ts)
- [`autocomplete-view.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-view.ts)

## State и события

Vanilla уже предоставляет:

- отдельные `value`, `values`, `inputValue`, `open` и `options` properties;
- `alt-before-open-change`, который может отменить переход;
- `alt-open-change` с reason и source event;
- `alt-change` с `select`, `remove`, `clear` и `create`;
- отдельное `alt-input`.

Контракт описан в:

- [`types.ts`](packages/atl-ui-vanilla/src/components/autocomplete/types.ts)
- [`autocomplete-properties.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-properties.ts)
- [`autocomplete-events.ts`](packages/atl-ui-vanilla/src/components/autocomplete/autocomplete-events.ts)

Для parity отсутствуют:

- `onHighlightChange` с причинами mouse/keyboard/touch;
- полный набор MUI change/input/close reasons;
- `autoSelect`-причина blur;
- стандартная отмена встроенного keyboard handler;
- точный controlled/uncontrolled/defaultValue lifecycle MUI.

## Floating label: autocomplete, input и select

Запрошенного `user-select: none` нет:

- [`_input.scss`](packages/atl-ui-vanilla/src/styles/components/_input.scss)
- [`_select.scss`](packages/atl-ui-vanilla/src/styles/components/_select.scss)

У label стоит `pointer-events: none`, но это не равнозначно запрету выделения текста. Autocomplete
наследует поведение через вложенный `alt-input`.

Также отсутствует MUI-подобный root `mousedown` guard, предотвращающий blur/refocus при клике по
label-зоне. Нативный `<label>` обычно возвращает focus input, поэтому финальное визуальное состояние
может выглядеть правильным, но последовательность browser events отличается.

## Поведения MUI, которых пока нет

- `autoComplete` — inline completion с выделением недопечатанного хвоста;
- `autoSelect`;
- `selectOnFocus`;
- `blurOnSelect: true | mouse | touch`;
- `disableClearable`;
- MUI-default `disableCloseOnSelect` и Ctrl/Cmd исключение;
- `filterSelectedOptions`;
- `includeInputInList`;
- `disableListWrap`;
- `disabledItemsFocusable`;
- управляемый `handleHomeEndKeys`;
- `resetHighlightOnMouseLeave`;
- автоматический `forcePopupIcon`;
- `groupBy`;
- mouse/touch/keyboard highlight events;
- multiple item focus/delete model;
- fixed tags и limit tags;
- расширенная фабрика фильтра;
- virtualization;
- полный MUI event-reason contract.

## Что не следует менять ради MUI parity

Следующие различия являются частью архитектуры vanilla-пакета:

- zero runtime dependencies;
- Web Components и light DOM;
- hidden native `<select>` как form carrier;
- отправка canonical option `value`, включая multiple значения;
- cancellable `alt-before-open-change`;
- общий top-layer/anchored-overlay lifecycle;
- декларативные `alt-option` и bounded DOM updates вместо произвольных render callbacks.

Они описаны в
[`architecture.md`](packages/atl-ui-vanilla/docs/architecture.md) и не мешают воспроизвести
пользовательское поведение MUI.

## План достижения parity

### Этап 1. Исправить критические инварианты

1. Блокировать открытие и selection в readonly во всех путях: focus, trigger, pointer, keyboard и
   программный open-state rendering.
2. Не допускать потери focus input при `pointerdown` на listbox/options/empty state.
3. Добавить непосредственный input blur lifecycle и исключение для взаимодействия внутри popup.
4. Добавить regression tests для readonly и focus retention.

### Этап 2. Привести defaults к MUI

1. `open-on-focus` по умолчанию `false`.
2. Не активировать первый option без `auto-highlight`.
3. `clear-on-escape` по умолчанию `false`.
4. Закрывать single и multiple после выбора по умолчанию.
5. Сохранить конфигурацию для старого поведения через явные attributes/properties.
6. Оценить backward compatibility и отметить изменение defaults в документации.

### Этап 3. Реализовать mouse/root state machine

1. Ввести единый `handleInputMouseDown`.
2. Клик по закрытому полю должен открывать popup даже при уже сфокусированном input.
3. Клик по открытому пустому полю должен закрывать popup.
4. Клик по открытому полю со значением не должен закрывать popup.
5. Clear action не должен запускать root toggle.
6. Клик по label/root-зоне должен предотвращать blur/refocus, но клик по самому native input не должен
   мешать каретке.
7. Добавить `user-select: none` для floating labels autocomplete/input/select.

### Этап 4. Исправить highlight и клавиатуру

1. Разделить состояние «нет highlight» и active option.
2. Реализовать корректный первый ArrowDown/ArrowUp.
3. Page Up/Down должен ограничиваться краями, а не оборачиваться.
4. Добавить конфигурации list wrap, Home/End, disabled focus и include-input.
5. Добавить mouse/touch highlight и причины изменения.
6. Добавить возможность потребителю отменить встроенную обработку клавиш.

### Этап 5. Привести FreeSolo и ARIA

1. Автоматически скрывать popup indicator в freeSolo с возможностью принудительного показа.
2. Не показывать пустой popup в freeSolo без loading/content.
3. Использовать `aria-autocomplete="list"`, пока inline completion не реализован.
4. Разделить listbox и status empty/loading states.
5. Связать listbox с label autocomplete.
6. Добавить `autoSelect`, `selectOnFocus` и конфигурируемый Home/End.

### Этап 6. Multiple behavior

1. Закрывать после выбора по MUI-default, кроме явно настроенного режима и Ctrl/Cmd selection.
2. Ввести модель выбранных items, не привязанную к конкретному визуальному виду chip.
3. Реализовать ArrowLeft/ArrowRight, Backspace и Delete.
4. Добавить per-item remove action и readonly guards.
5. Рассмотреть fixed items и limit/collapse behavior.

### Этап 7. Расширенные режимы

1. `autoComplete`, `blurOnSelect`, `disableClearable`, `filterSelectedOptions`.
2. Grouping.
3. MUI-подобная фабрика фильтра: accents, case, trim, matchFrom, stringify и limit.
4. Более полный event-reason contract.
5. Virtualization/infinite-scroll extension points без добавления runtime dependency.

### Этап 8. Проверка

Для каждого этапа нужны focused unit/regression tests и browser tests минимум в Chromium, Firefox и
WebKit. Финальная проверка vanilla-пакета:

```sh
npm run verify:vanilla
npm run test:browser --workspace @atlanticrev/atl-ui-vanilla
```

При этом необходимо сохранять независимость vanilla-пакета и не добавлять runtime dependencies.

## Зафиксированные результаты живой проверки

| Сценарий | MUI 9.3.1 | Vanilla |
| --- | --- | --- |
| Focus без клика | Закрыт | Открыт |
| Открытие пустого поля | Нет активного option | Сразу активен первый option |
| Повторный клик пустого открытого поля | Закрывает | Оставляет открытым |
| Клик после Escape при сохранённом focus | Снова открывает | Остаётся закрытым |
| Повторный клик открытого поля со значением | Оставляет открытым | Оставляет открытым |
| Второй Escape при закрытом popup | Сохраняет значение | Очищает значение |
| Mouse selection single | Закрывает, input сохраняет focus | Закрывает, input теряет focus |
| Mouse selection multiple | Закрывает, input сохраняет focus | Оставляет открытым, input теряет focus |
| Readonly selection | Popup не показывается, значение неизменно | Popup открывается, значение изменяется |
| FreeSolo без совпадений | Нет popup/listbox и popup indicator | Есть trigger, открытый listbox и empty state |
| Combo без совпадений | Status `No options`, `aria-expanded=false` | Empty option в listbox, `aria-expanded=true` |
| Focus selected combo | Весь текст selected | Каретка остаётся в обычной позиции |

Этот документ фиксирует состояние на дату исследования. Перед реализацией следует повторно проверить
текущую версию MUI, если эталонная версия изменится.
