# Публикация `@atlanticrev/atl-ui-vanilla`

Пакет публикуется вручную в GitHub Packages. GitHub Actions не публикует пакет автоматически при push
тега: workflow `Verify ATL UI Vanilla release` оставлен только как необязательная ручная проверка.

## Что делает команда

Команда `npm run publish:vanilla`:

1. проверяет GitHub registry, совпадение версии пакета и публичной константы;
2. разрешает публикацию только из чистой ветки `main`, совпадающей с локальным `origin/main`;
3. проверяет авторизацию и отсутствие этой версии в GitHub Packages;
4. запускает полный vanilla gate и установку tarball в чистый consumer project;
5. публикует workspace `@atlanticrev/atl-ui-vanilla`.

## Подготовка доступа

Для локальной публикации нужен GitHub personal access token (classic) со scopes `read:packages` и
`write:packages`, а также write-доступ к пакету и репозиторию. Один раз настройте его в пользовательском
`~/.npmrc`; проектный `.npmrc` содержит только mapping registry и не переопределяет пользовательский токен.
Не вставляйте токен в команду или отслеживаемые файлы. Проверьте, что visibility пакета в GitHub — private.

Для входа используйте интерактивную команду и введите PAT как пароль:

```bash
npm login --scope=@atlanticrev --auth-type=legacy --registry=https://npm.pkg.github.com
```

Workflow проверки использует встроенный `GITHUB_TOKEN` с `packages: read`; дайте репозиторию доступ к
пакету `@atlanticrev/atl-formatter`: в настройках пакета откройте `Manage Actions access` → `Add repository`
и выберите **Read**. Для publishing workflow так же добавьте source repository к публикуемому пакету с
правами **Write**; дополнительно нужны `packages: write` и `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`
после `actions/setup-node` с GitHub registry. Одних workflow permissions для существующего пакета недостаточно.
Токен только с `read:packages` подходит для установки и проверок, но не для локальной публикации.

Проверьте текущую авторизацию:

```bash
npm whoami --registry=https://npm.pkg.github.com
```

## Выпуск

Сначала получите актуальный release commit в `main`:

```bash
git switch main
git pull --ff-only origin main
```

Затем выполните единственную команду публикации:

```bash
npm run publish:vanilla
```

После успешной публикации зафиксируйте release commit тегом:

```bash
git tag -a atl-ui-vanilla-v0.8.0 -m "@atlanticrev/atl-ui-vanilla 0.8.0"
git push origin atl-ui-vanilla-v0.8.0
```

Если команда завершилась ошибкой, тег создавать не нужно. Повторный запуск безопасен: команда заранее
проверяет, опубликована ли уже текущая версия.
