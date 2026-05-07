# Plan: AI-ментор на TypeScript (NestJS + SQLite + Ollama)

## Контекст

Необходимо реализовать REST API для ИИ-ментора на TypeScript в NestJS-приложении `apps/ai-mentor`.

---

## Структура файлов

```
apps/ai-mentor/src/
├── app/
│   ├── app.module.ts           ← обновить: подключить SessionsModule
│   ├── app.controller.ts       ← оставить как есть
│   └── app.service.ts          ← оставить как есть
├── config/
│   └── config.service.ts       ← env-переменные (OPENAI_API_URL, OPENAI_API_KEY, OPENAI_MODEL, DATABASE_PATH, SYSTEM_PROMPT_PATH)
├── database/
│   ├── database.module.ts
│   └── database.service.ts     ← SQLite: initDb, createSession, endSession, getSession, addMessage, getSessionMessages, getAllSessions
├── sessions/
│   ├── sessions.module.ts
│   ├── sessions.controller.ts  ← 5 маршрутов (аналог routes.py)
│   ├── sessions.service.ts     ← бизнес-логика
│   └── dto/
│       ├── message-request.dto.ts
│       ├── message-response.dto.ts
│       ├── session-response.dto.ts
│       └── session-detail-response.dto.ts
├── ai/
│   ├── ai.module.ts
│   └── ai.service.ts           ← OpenAI-клиент, generateResponse()
└── main.ts                     ← без изменений (порт 3000, префикс /api)
```

Также в `apps/ai-mentor/`:
- `.env` — переменные окружения
- `system_prompt.txt` — системный промпт

---

## Зависимости для установки

```bash
npm install better-sqlite3 openai dotenv
npm install --save-dev @types/better-sqlite3
```

---

## Маршруты (аналог routes.py)

| Метод | Путь | Действие |
|-------|------|----------|
| POST | `/api/sessions` | Создать новую сессию |
| POST | `/api/sessions/:id/messages` | Отправить сообщение, получить ответ LLM |
| POST | `/api/sessions/:id/end` | Завершить сессию |
| GET | `/api/sessions` | Список всех сессий |
| GET | `/api/sessions/:id` | Детали сессии |

---

## Схема БД (SQLite)

```sql
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER,
  role TEXT,
  content TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

---

## Конфигурация (.env)

```
OPENAI_API_URL=http://localhost:11434/v1
OPENAI_API_KEY=ollama
OPENAI_MODEL=llama3.2
DATABASE_PATH=./mentor.db
SYSTEM_PROMPT_PATH=./system_prompt.txt
```

---

## Логика AiService

- Ленивая инициализация OpenAI-клиента
- Кэширование системного промпта из файла
- `generateResponse(conversationHistory)`: добавляет system-сообщение + историю, вызывает `chat.completions.create()`

---

## Проверка

1. Запустить Ollama: `ollama serve` + `ollama pull llama3.2`
2. Запустить приложение: `npx nx serve ai-mentor`
3. Создать сессию: `POST /api/sessions`
4. Отправить сообщение: `POST /api/sessions/1/messages` с `{"message": "Привет!"}`
5. Проверить историю: `GET /api/sessions/1`
6. Завершить сессию: `POST /api/sessions/1/end`
