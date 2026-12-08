# ATL UI

`@atlanticrev/atl-ui-vanilla` — UI-библиотека Atlantic Rev на light DOM Web Components и native CSS recipes.
У пакета ноль runtime dependencies. Корень репозитория — приватный workspace для разработки, проверок и
выпуска; устанавливаемый пакет находится в `packages/atl-ui-vanilla/`.

Актуальный продуктовый план: [`VANILLA_PRODUCT_PLAN.md`](VANILLA_PRODUCT_PLAN.md).
Публичный контракт: [`public-api.md`](packages/atl-ui-vanilla/docs/public-api.md).

## Vanilla Web Components

```bash
npm install --save-exact @atlanticrev/atl-ui-vanilla@0.8.0
```

Для production-приложения подключайте только нужные entry points:

```ts
import '@atlanticrev/atl-ui-vanilla/default.css';
import { defineAltInput } from '@atlanticrev/atl-ui-vanilla/input';
import { defineAltSelect } from '@atlanticrev/atl-ui-vanilla/select';
import { defineAltTextarea } from '@atlanticrev/atl-ui-vanilla/textarea';

defineAltInput();
defineAltSelect();
defineAltTextarea();
```

```html
<alt-input label="Title" name="title" required></alt-input>
<alt-textarea label="Caption" name="caption" rows="5"></alt-textarea>
<alt-select label="Channel" name="channel" required>
  <alt-option label="YouTube" value="youtube"></alt-option>
  <alt-option label="TikTok" value="tiktok"></alt-option>
</alt-select>
```

Пакет предоставляет 22 категории managed/behavioral компонентов, 12 native CSS recipes, все варианты
календаря и range picker, Drawer/Sheet, а также общий top-layer overlay-механизм. Imports безопасны при SSR
и не регистрируют custom elements автоматически. Полная инструкция находится в
[`packages/atl-ui-vanilla/README.md`](packages/atl-ui-vanilla/README.md); изменения релиза `0.8.0` — в
[`release notes`](packages/atl-ui-vanilla/docs/releases/0.8.0.md).

## Стили и темы

- `@atlanticrev/atl-ui-vanilla/core.css` — default tokens `--alt-*`.
- `@atlanticrev/atl-ui-vanilla/theme.css` — базовые стили и component recipes.
- `@atlanticrev/atl-ui-vanilla/default.css` — оба слоя одним импортом.

Для своей темы задайте semantic tokens и подключите component recipes:

```ts
import './brand-tokens.css';
import '@atlanticrev/atl-ui-vanilla/theme.css';
```

Для частичного переопределения подключите `default.css`, затем свой stylesheet с документированными
`--alt-*` tokens и component variables. Сохраняйте порядок cascade layers `alt.reset`, `alt.tokens`,
`alt.components`, `alt.utilities`, `alt.overrides`. Не копируйте внутренние SCSS-файлы в приложение.

## GitHub Packages access

The supported vanilla package is distributed through GitHub Packages. Consuming projects need this `.npmrc` mapping:

```ini
@atlanticrev:registry=https://npm.pkg.github.com
```

Authenticate once with a GitHub personal access token (classic) with `read:packages` and package access:

```bash
npm login --scope=@atlanticrev --auth-type=legacy --registry=https://npm.pkg.github.com
```

Keep the token in your user-level `~/.npmrc`, outside repositories. GitHub Actions uses `GITHUB_TOKEN`
with `packages: read`, package access, and `NODE_AUTH_TOKEN` configured by `actions/setup-node`. Pin exact versions.
For existing packages, grant each consuming or verification repository **Read** access in GitHub package settings
under `Manage Actions access` → `Add repository`. A future publishing workflow needs **Write** access there
as well as `packages: write`; its workflow permission alone does not grant access to an existing package.

## Разработка и каталог

Рекомендуемый Node указан в `.nvmrc`. Запустите `nvm install` и `nvm use`, затем `npm ci`.
Development runtime должен удовлетворять `package.json#devEngines`.

```bash
npm run storybook
```

Команда запускает существующий HTML/TypeScript-каталог через Vite. После запуска откройте напечатанный
localhost URL с `/storybook.html`; браузер автоматически не открывается. Поиск, темы, варианты компонентов
и HTML примеров доступны в каталоге. Пилот находится на `/`, showcase — на `/components.html`.

| Команда | Назначение |
|---|---|
| `npm run dev` | Vite demo |
| `npm run build` | JS, declarations и три CSS entry points пакета |
| `npm run lint` | Biome lint workspace |
| `npm run format:fix` | Biome fixes/formatting и package formatter |
| `npm run typecheck` | Проверка package TypeScript |
| `npm test` | Package unit tests |
| `npm run test:watch` | Package unit tests в watch mode |
| `npm run build-storybook` | Production build demo и каталога |
| `npm run verify:vanilla` | Полный quality gate, включая browser engines |
| `npm run verify:vanilla:consumer` | Tarball exports, SSR safety, зависимости и tree shaking |
| `npm run release:vanilla:check` | Полный release gate |
| `npm run publish:vanilla` | Ручная публикация после release gate |

`format:fix` также запускается для staged-файлов перед коммитом. Корневые `build`, `typecheck`, `test`,
`dev` и `storybook` делегируют команды vanilla workspace.

## Выпуск

Публикуется только `@atlanticrev/atl-ui-vanilla`; root workspace остаётся приватным.
Существующие правила авторизации, чистой ветки `main` и проверки версии описаны в
[`releasing.md`](packages/atl-ui-vanilla/docs/releasing.md). Автоматической публикации по тегу нет.
