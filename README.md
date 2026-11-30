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
