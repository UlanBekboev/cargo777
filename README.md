# КАРГО 777 — Полная система

## Структура проекта
```
cargo/
├── src/          ← Next.js фронтенд (порт 3000)
└── backend/      ← NestJS API     (порт 4000)
```

## Запуск (2 терминала)

### Терминал 1 — Бэкенд
```bash
cd backend
npm install
npm run db:generate    # генерация Prisma клиента
npm run db:push        # создание базы данных (SQLite файл)
npm run start:dev      # запуск на http://localhost:4000
```

### Терминал 2 — Фронтенд
```bash
npm run dev            # запуск на http://localhost:3000
```

## API эндпоинты

| Метод | URL                      | Описание              |
|-------|--------------------------|-----------------------|
| POST  | /api/auth/register       | Регистрация           |
| POST  | /api/auth/login          | Вход                  |
| GET   | /api/auth/me             | Текущий пользователь  |
| PATCH | /api/auth/change-password| Смена пароля          |
| GET   | /api/packages            | Список посылок        |
| POST  | /api/packages            | Добавить посылку      |
| DELETE| /api/packages/:id        | Удалить посылку       |

## Переключение на PostgreSQL (продакшн)
В `backend/.env` замените строку:
```
DATABASE_URL="postgresql://user:password@localhost:5432/cargo777"
```
И в `backend/prisma/schema.prisma`:
```
provider = "postgresql"
```
Затем запустите `npm run db:push`.
