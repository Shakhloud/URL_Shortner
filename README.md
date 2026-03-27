# URL Shortener

Полноценный URL Shortener сервис, построенный с использованием NestJS для backend и Next.js для frontend.

## Стек технологий

### Backend
- **NestJS** - прогрессивный Node.js фреймворк
- **TypeORM** - ORM для работы с PostgreSQL
- **PostgreSQL** - реляционная база данных
- **Redis** - кэширование и сессии
- **JWT** - аутентификация
- **Passport** - авторизация

### Frontend
- **Next.js 14** - React фреймворк
- **React 18** - UI библиотека
- **TypeScript** - типизация
- **Tailwind CSS** - стилизация
- **Zustand** - state management
- **Axios** - HTTP клиент

## Структура проекта

```
url-shortener/
├── backend/                 # NestJS приложение
│   ├── src/
│   │   ├── modules/         # Модули приложения
│   │   │   ├── auth/       # Модуль авторизации
│   │   │   ├── users/      # Модуль пользователей
│   │   │   ├── links/      # Модуль ссылок
│   │   │   └── health/     # Модуль проверки здоровья
│   │   ├── database/
│   │   │   ├── migrations/ # Миграции TypeORM
│   │   │   └── scripts/    # SQL скрипты
│   │   ├── app.module.ts   # Главный модуль
│   │   └── main.ts         # Точка входа
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/                 # Next.js приложение
│   ├── src/
│   │   ├── app/           # App Router страницы
│   │   ├── components/     # React компоненты
│   │   ├── services/      # API сервисы
│   │   └── store/         # Zustand хранилище
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml      # Docker Compose (PostgreSQL, Redis, Backend, Frontend)
├── .env.example           # Пример переменных окружения
├── .gitignore
├── LICENSE
└── README.md
```

## Структура базы данных

### Таблица users
| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL | Первичный ключ |
| email | VARCHAR(255) | Email (уникальный) |
| password_hash | VARCHAR(255) | Хэш пароля |
| created_at | TIMESTAMP | Дата создания |
| updated_at | TIMESTAMP | Дата обновления |

**Индексы:**
- `idx_users_email` (UNIQUE) - для быстрого поиска по email

### Таблица links
| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL | Первичный ключ |
| user_id | INTEGER | FK к users (nullable) |
| long_url | TEXT | Длинный URL |
| short_code | VARCHAR(20) | Короткий код (уникальный) |
| custom_alias | VARCHAR(50) | Кастомный алиас (уникальный, nullable) |
| clicks | INTEGER | Счётчик кликов |
| created_at | TIMESTAMP | Дата создания |
| updated_at | TIMESTAMP | Дата обновления |

**Индексы:**
- `idx_links_short_code` (UNIQUE) - для быстрого поиска по short_code
- `idx_links_custom_alias` (UNIQUE) - для быстрого поиска по custom_alias
- `idx_links_user_id` - для поиска ссылок пользователя

### Таблица link_stats
| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL | Первичный ключ |
| link_id | INTEGER | FK к links |
| user_id | INTEGER | FK к users (nullable) |
| clicked_at | TIMESTAMP | Время клика |
| ip_address | VARCHAR(45) | IP адрес (nullable) |

**Индексы:**
- `idx_link_stats_link_id` - для поиска статистики по ссылке
- `idx_link_stats_clicked_at` - для временного анализа

## Быстрый старт

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd url-shortener
```

### 2. Настройка переменных окружения

```bash
cp .env.example .env
```

Отредактируйте `.env` файл, изменив значения при необходимости.

### 3. Запуск с помощью Docker Compose (рекомендуется)

```bash
docker-compose up -d
```

Это запустит все 4 контейнера:
- **PostgreSQL** - база данных (порт 5432)
- **Redis** - кэширование (порт 6379)
- **Backend** - API сервер (порт 4000)
- **Frontend** - веб-интерфейс (порт 3000)

После запуска:
- Фронтенд будет доступен по адресу: http://localhost:3000
- Бэкенд API будет доступен по адресу: http://localhost:4000

### 4. Ручной запуск (без Docker)

#### Backend

```bash
cd backend
npm install
npm run start:dev
```

Backend будет доступен по адресу: http://localhost:4000

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend будет доступен по адресу: http://localhost:3000

## Запуск с использованием Docker

### Backend

```bash
cd backend
docker build -t url-shortener-backend .
docker run -p 4000:4000 --env-file ../.env url-shortener-backend
```

### Frontend

```bash
cd frontend
docker build -t url-shortener-frontend .
docker run -p 3000:3000 --env-file ../.env url-shortener-frontend
```

## API Endpoints

### Аутентификация

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Регистрация нового пользователя |
| POST | `/api/auth/login` | Вход пользователя |
| POST | `/api/auth/refresh` | Обновление токена |

### Ссылки (Links)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/links` | Создание короткой ссылки |
| GET | `/api/links` | Получение всех ссылок пользователя |
| GET | `/api/links/:id` | Получение конкретной ссылки |
| GET | `/api/links/:id/stats` | Получение статистики ссылки |
| DELETE | `/api/links/:id` | Удаление ссылки |
| GET | `/:shortCode` | Перенаправление по короткой ссылке |

### Здоровье

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Проверка статуса сервера |

## Переменные окружения

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Порт сервера | `4000` |
| `NODE_ENV` | Окружение | `development` |
| `FRONTEND_URL` | URL фронтенда | `http://localhost:3000` |
| `BASE_URL` | Базовый URL | `http://localhost:4000` |
| `DB_HOST` | Хост PostgreSQL | `localhost` |
| `DB_PORT` | Порт PostgreSQL | `5432` |
| `DB_USERNAME` | Имя пользователя БД | `postgres` |
| `DB_PASSWORD` | Пароль БД | `postgres` |
| `DB_DATABASE` | Имя базы данных | `url_shortener` |
| `DB_SYNCHRONIZE` | Синхронизация схемы | `false` |
| `REDIS_HOST` | Хост Redis | `localhost` |
| `REDIS_PORT` | Порт Redis | `6379` |
| `JWT_SECRET` | Секретный ключ JWT | - |
| `JWT_EXPIRES_IN` | Время жизни JWT | `24h` |

### Frontend

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | URL API бэкенда | `http://localhost:4000` |

## Управление миграциями

```bash
# Создать новую миграцию
npm run typeorm migration:generate -- src/database/migrations/MigrationName

# Запустить миграции
npm run typeorm migration:run

# Откатить миграции
npm run typeorm migration:revert

# Показать статус миграций
npm run typeorm migration:show
```

## Разработка

### Backend

```bash
cd backend

# Установка зависимостей
npm install

# Режим разработки
npm run start:dev

# Продакшен сборка
npm run build

# Запуск продакшен версии
npm run start:prod

# Линтинг
npm run lint

# Тесты
npm test
```

### Frontend

```bash
cd frontend

# Установка зависимостей
npm install

# Режим разработки
npm run dev

# Продакшен сборка
npm run build

# Запуск продакшен версии
npm run start

# Проверка типов
npm run type-check
```

## Лицензия

MIT
