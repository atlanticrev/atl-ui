# План развития ATL UI Vanilla

Этот файл содержит только актуальные задачи после релиза `@atlanticrev/atl-ui-vanilla@0.3.1`.
Выполненные этапы удаляются отсюда: история изменений хранится в Git и
[`release notes`](packages/atl-ui-vanilla/docs/releases/0.3.1.md).

## Текущее состояние

- В пакете поддерживаются 33 компонента и CSS-рецепта, включая единый Drawer/Sheet с четырьмя направлениями.
- Dialog и Drawer используют общий native-modal lifecycle, блокировку фонового scroll и динамический viewport;
  Drawer и мобильные календарные шторки — общий swipe-dismiss механизм без runtime dependencies. Dialog
  открывается и закрывается плавно, а touch-жесты Sheet не прокручивают страницу под overlay.
- `0.3.1` опубликован в GitHub Packages и отмечен как latest.
- Release tag: `atl-ui-vanilla-v0.3.1`.
- Пакет приватный; приложению-потребителю потребуется доступ к GitHub Packages.
- Production-каталог: <https://atl-ui.vercel.app/storybook.html>.
- Пакет независимо подключается к приложению; root workspace содержит только tooling.

## 1. Подключить библиотеку в social-video-posting

- ⬜ Выбрать один реальный экран с Input, Select, Autocomplete и календарями.
- ⬜ Настроить приложению доступ к приватному пакету без хранения токена в репозитории.
- ⬜ Подключить только используемые JS entry points и CSS; не использовать `define-all` в production flow.
- ⬜ Перенести форму и проверить submit, reset, validation и сериализацию `FormData`.
- ⬜ Проверить клавиатуру, focus restore, мобильную версию и top-layer overlays.
- ⬜ Зафиксировать реальные пробелы публичного API и закрывать только подтверждённые сценарии.
- ⬜ Мигрировать остальные экраны постепенно, без массовой переписи.

## 2. Измерить производительность после интеграции

- ⬜ Измерить реально загруженные JS и CSS и проверить tree shaking.
- ⬜ Снять parse/evaluate, long tasks и использование памяти.
- ⬜ Снять LCP, INP и CLS на production-сборке приложения.
- ⬜ Сравнить один экран до и после интеграции на одинаковом сценарии и окружении.
- ⬜ Обновить
  [`bundle-baseline.md`](packages/atl-ui-vanilla/docs/bundle-baseline.md) фактическими данными.

## 3. Развивать библиотеку от реальных потребностей

- ⬜ Добавлять компоненты только под подтверждённые сценарии приложения.
- ⬜ Выбирать browser-native контракт, если он проще и надёжнее.
- ⬜ Развивать API по подтверждённым сценариям, а не по аналогии с другими библиотеками.
- ⬜ Сохранять zero-runtime-dependency, light DOM, SSR-safe imports и независимые entry points.
- ⬜ Сохранять публичные package contracts обратно совместимыми до согласованного breaking change.
