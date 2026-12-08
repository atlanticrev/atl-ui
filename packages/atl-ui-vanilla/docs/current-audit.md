# Аудит поддерживаемого vanilla-пакета

## Границы пакета

Публикуемый пакет — `@atlanticrev/atl-ui-vanilla`. Корень репозитория приватный и содержит только workspace
команды, CI и release tooling. Пакет имеет собственные исходники, build configuration, test setup и Vite
каталог; его runtime не зависит от корневых модулей или demo-файлов.

Публичная поверхность определяется `package.json#exports`, `src/index.ts` и component barrels. Точный
перечень поддерживаемых элементов, CSS recipes и entry points находится в [`public-api.md`](public-api.md).

## Rendering и lifecycle

- Light-DOM элементы владеют только явно обозначенными внутренними частями и сохраняют authored content.
- Каждый `define*` идемпотентен; отдельные entry points не регистрируют элементы автоматически.
- Controllers отвечают за focus, dismissal, positioning, selection и browser lifecycle.
- Table получает serializable cells или authored content; приложение владеет произвольным rendering.
- Содержимое передаётся через native markup и конкретные `Node` properties, state — properties и `alt-*` events.

## Стили и темы

`core.css` содержит default `--alt-*` tokens, `theme.css` — base styles и component recipes, `default.css`
объединяет их. Порядок слоёв: `alt.reset`, `alt.tokens`, `alt.components`, `alt.utilities`, `alt.overrides`.
Shadow DOM не используется; documented tokens, selectors и component variables остаются публичным контрактом.

## Формы и accessibility

Input и file controls сохраняют настоящий `<input>`. Select показывает listbox и отправляет значение через
скрытый `<select>`. Checkbox, radio и switch остаются native inputs. FormData, reset, constraint validation,
autofill и accessibility проверяются unit и browser tests. Keyboard, focus restore и dismissal требуют
проверки в реальном браузере.

## SSR и packaging

Entry point imports безопасны без browser globals. Native recipes используют server markup. Elements
переиспользуют только распознанные owned parts; неизвестный DOM не считается внутренним. Проверка tarball
подтверждает наличие exports, отсутствие runtime dependencies, SSR safety и tree shaking.

## Проверки

`npm run verify:vanilla` запускает lint, formatting, types, unit/browser tests и build. Команда
`npm run verify:vanilla:consumer` отдельно проверяет packed consumer. Каталог собирается через
`npm run build-storybook`. Результаты конкретного запуска нужно фиксировать отдельно: наличие команды
само по себе не подтверждает, что проверка прошла.
