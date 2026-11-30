# Локальная проверка

Дата: 30.11.2026. Среда: Windows, Node.js 22.14.0, npm 10.9.2.

| Проверка | Результат |
|---|---|
| `npm ci` из lockfile | Успешно |
| `npm run check` | Успешно |
| `npm test` | 25 тестов, 25 пройдено |
| Покрытие `src/domain.js` | 100% строк, ветвей и функций |
| Покрытие `src/server.js` | 90,14% строк, 92,50% ветвей |
| `npm run lint:openapi` | OpenAPI валиден, Redocly CLI 2.84.0 |
| `npm audit` | Известных уязвимостей не найдено |
| Проверка формы в headless Edge | Расчёт 35 100 руб., сохранение, перезагрузка, удаление — успешно |
| Мобильная ширина 390 px | Горизонтального переполнения нет; просмотрен скриншот |
| Ошибки JavaScript страницы | Не обнаружены при проверке формы |
| Локальная сборка/запуск Docker | Пропущено по указанию пользователя: Docker на ПК не работает |

Docker-проверка оставлена в GitHub Actions на ubuntu-latest. Фактические результаты удалённых запусков указываются отдельно после публикации.

## Проверка GitHub

После исправления ожидания готовности контейнера успешно выполнены:

- [CI: Node 22/24, OpenAPI и Docker smoke-test](https://github.com/Lacane12/project-estimator/actions/runs/46366475560).
- [Публикация Pages и образа](https://github.com/Lacane12/project-estimator/actions/runs/46366509253).
- [Swagger UI](https://lacane12.github.io/project-estimator/) и openapi.json возвращают HTTP 200.
- GHCR: ghcr.io/lacane12/project-estimator, видимость public.

Первый запуск CI завершился ошибкой: HTTP-запрос выполнялся до готовности контейнера. Исправлено явным ожиданием healthcheck; успешный повторный запуск указан выше.
