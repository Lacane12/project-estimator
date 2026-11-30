# Смета небольшого проекта — лабораторная работа №6

Простой серверный конструктор смет для SEO, GEO (оптимизация видимости в генеративном поиске) и Яндекс Директа. Основной акцент работы: REST API, OpenAPI, автоматические тесты, Docker и CI/CD.

## Запуск

Нужен Node.js 22 или 24. Из корня репозитория:

```sh
npm ci
npm start
```

- Приложение: http://localhost:3000
- Swagger UI: http://localhost:3000/docs
- OpenAPI 3.0.3: [public/openapi.json](../public/openapi.json)
- Проверка состояния: http://localhost:3000/health

Нет сторонних зависимостей времени выполнения. Переменные окружения: `PORT` (3000), `DATA_FILE` (по умолчанию `data/estimates.json`). Сервер слушает `0.0.0.0`. Данные сохраняются между перезапусками; не запускайте несколько процессов с одним файлом данных.

## Возможности

Выберите услуги, задайте целое количество от 1 до 1000 и скидку от 0 до 100%. В форме количество 0 исключает услугу. Доступны предварительный расчёт, сохранение, просмотр списка и удаление смет. Цены берутся только из серверного каталога. Повторяющиеся услуги запрещены: меняйте количество в одной позиции.

Все суммы API — целые копейки RUB. Стоимость строки = цена × количество; скидка = `Math.round(сумма × процент / 100)`; итог = сумма − скидка. Цены демонстрационные, НДС и рекламный бюджет не включены. Авторизация отсутствует: приложение рассчитано на учебный локальный запуск, все пользователи видят общие сметы.

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | `/health` | Проверка состояния |
| GET | `/api/services` | Каталог услуг |
| POST | `/api/estimates/preview` | Расчёт без сохранения |
| GET | `/api/estimates` | Все сметы |
| POST | `/api/estimates` | Создание сметы |
| GET | `/api/estimates/{id}` | Одна смета |
| DELETE | `/api/estimates/{id}` | Удаление |

Пример тела POST (Content-Type: application/json):

```json
{
  "projectName": "Продвижение магазина",
  "items": [
    { "serviceId": "seo-audit", "quantity": 1 },
    { "serviceId": "direct-setup", "quantity": 2 }
  ],
  "discountPercent": 10
}
```

Ожидаемый итог: 3 510 000 копеек = 35 100 рублей. Некорректные данные дают 400, неизвестная смета — 404, тело больше 64 КиБ — 413, неподходящий Content-Type — 415. JSON-файл заменяется через временный файл; при ошибке записи API не сообщает об успешном сохранении.

## Проверки

```sh
npm run check
npm test
npm run lint:openapi
```

`node:test` проверяет расчёты, скидки, граничные значения, валидацию и HTTP-сценарий с настоящим сервером на свободном порту. Для каждого прогона используется временное хранилище. Отчёт о покрытии выводится в терминал. Redocly проверяет спецификацию OpenAPI. Тесты не требуют Docker.

## Docker

Нужен запущенный Docker Engine / Docker Desktop (Linux containers).

```sh
docker build -t project-estimator:local .
docker run --rm -d --name project-estimator -p 127.0.0.1:3000:3000 -v estimator-data:/app/data project-estimator:local
curl --fail http://localhost:3000/health
docker logs project-estimator
docker stop project-estimator
```

Либо `docker compose up --build -d`, затем `docker compose down`. Именованный том сохраняет сметы. `docker compose down -v` удаляет данные. Образ работает от пользователя `node`, имеет healthcheck. В образ не включаются тесты, dev-зависимости и локальные сметы.

## Загрузка в GitHub и обязательные настройки

Создайте **публичный пустой** репозиторий, например `project-estimator`, без автоматически созданного README. Локальная основная ветка — `main`.

```sh
git add .
git commit -m "Implement project estimator with tests and CI/CD"
git remote add origin https://github.com/YOUR_LOGIN/project-estimator.git
git push -u origin main
```

1. В `Settings → Actions → General` разрешите GitHub Actions. Workflow использует встроенный `GITHUB_TOKEN`; отдельный PAT не нужен. Если организационная политика запрещает запись packages/pages, её должен разрешить администратор.
2. В `Settings → Pages → Build and deployment → Source` выберите **GitHub Actions**. При необходимости разрешите ветке main развёртывание в environment `github-pages`.
3. Откройте Actions: сначала должен успешно завершиться **CI**, затем **Publish documentation and image**. Если первый push произошёл до включения Pages, после настройки запустите второй workflow вручную через `Run workflow` на main.
4. Документация появится по адресу `https://YOUR_LOGIN.github.io/project-estimator/`. В блоке **About → Edit → Website** на главной репозитория укажите этот URL.
5. После первой публикации откройте пакет контейнера: профиль GitHub → **Packages → project-estimator → Package settings → Change visibility → Public**. Публичность репозитория сама по себе не гарантирует публичность пакета GHCR.
6. Проверьте скачивание **без авторизации**, подставив логин и название репозитория строчными буквами. В PowerShell:

```powershell
$anonymousConfig = Join-Path $env:TEMP ('ghcr-check-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $anonymousConfig | Out-Null
docker --config $anonymousConfig pull ghcr.io/your_login/project-estimator:latest
```

7. Создайте ветку, внесите изменение и откройте Pull Request. Убедитесь, что CI запустился. Рекомендуется включить правило защиты main с обязательными проверками `Tests (Node 22)`, `Tests (Node 24)` и `docker-smoke`, запретив слияние при ошибке.

GitHub Pages размещает **статическую документацию**, серверное приложение там не работает. Для `Try it out` используйте Swagger на http://localhost:3000/docs: у API нет CORS для произвольных сайтов. Для отображения Swagger нужны доступные CDN-файлы `unpkg.com`.

## Пайплайны

- `.github/workflows/ci.yml`: каждый PR, push в main и ручной запуск; Node 22/24, установка из lockfile, синтаксис, тесты с покрытием, проверка OpenAPI, сборка и HTTP smoke-test Docker.
- `.github/workflows/release.yml`: после успешного CI для push в main либо вручную на main; повторная проверка точной ревизии, затем независимые jobs публикации Swagger UI в Pages и Docker в GHCR. Публикация PR не выполняется. Теги образа: `latest` и `sha-<полный SHA>`; имя приводится к нижнему регистру. Jobs публикуют одну и ту же проверенную ревизию. Публикации сериализованы.

Отчёт: [report.md](report.md). Проверки перед сдачей: [submission-checklist.md](submission-checklist.md).

## Использование LLM

Код, тесты, OpenAPI, HTML и workflow подготовлены с помощью публичной LLM OpenAI Codex по требованиям ЛР6. Проверки выполняются отдельно; наличие сгенерированного кода не заменяет их запуск.

Официальные справочники: [Node.js test runner](https://nodejs.org/docs/latest-v22.x/api/test.html), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [публикация Docker](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images), [права Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).
