# Проверка перед сдачей

- [ ] Создан публичный GitHub-репозиторий; основная ветка main.
- [ ] Локально пройдены `npm ci`, `npm run check`, `npm test`, `npm run lint:openapi`.
- [ ] Локально успешно выполнены `docker build` и запуск контейнера; `/health` отвечает ok.
- [ ] Проверена веб-форма: расчёт, сохранение, список, удаление.
- [ ] Создан PR, все проверки CI зелёные.
- [ ] В Pages выбран Source = GitHub Actions.
- [ ] После push в main прошёл release; Swagger UI доступен в Pages.
- [ ] URL Pages указан в About → Website.
- [ ] Образ появился в GHCR, Package visibility = Public.
- [ ] Образ скачан с пустым Docker config без авторизации.
- [ ] В отчёте заполнены фактические ссылки и приложены подтверждения.
