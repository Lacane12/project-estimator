# Смета небольшого проекта

Учебный конструктор смет для SEO, GEO и Яндекс Директа. Node.js, REST API, OpenAPI, тесты и CI/CD.

**[Открыть документацию API (Swagger UI)](https://lacane12.github.io/project-estimator/)**

GitHub Pages размещает документацию. Сам конструктор запускается локально:

```sh
npm ci
npm start
```

После запуска откройте `http://localhost:3000`.

Проверки: `npm run check`, `npm test`, `npm run lint:openapi`.
Docker: `docker compose up --build -d`.

[Инструкция](docs/guide.md) · [Отчёт](docs/report.md) · [OpenAPI](public/openapi.json)

Клиент ЛР7: [онлайн-конструктор](https://lacane12.github.io/project-estimator-ui/). Сервер поддерживает CORS для https://lacane12.github.io и локальных Vite-портов 5173/4173. Другие источники задаются через CORS_ORIGINS (список origin через запятую).
