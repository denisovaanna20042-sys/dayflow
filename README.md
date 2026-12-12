# DAYFLOW

Учебный планировщик с месячным календарём и задачами на день. Проект использует React, JavaScript, Vite и Tailwind CSS v4.

## Локальный запуск

Нужен Node.js 22 или новее.

```sh
npm ci
cp .env.example .env.local
# Заполните URL проекта Supabase и Publishable key в .env.local
npm run dev
```

Для production-сборки выполните `npm run build`, затем `npm run preview`.

## Проверки

```sh
npm test          # unit-тесты входа и репозитория задач
npm run build     # production-сборка
npm run test:smoke # проверка production preview и JavaScript bundle
```

GitHub Actions выполняет эти проверки и публикует сборку через GitHub Pages по HTTPS после успешной проверки ветки `main`. Для production-сборки в GitHub Actions Variables задайте `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Данные и ограничения

Вход и регистрация доступны через Supabase Auth по email/паролю или через Google. При включённом подтверждении email новая регистрация потребует подтвердить адрес по письму; доставка письма на произвольные адреса может требовать настройки SMTP Supabase. Первый успешный вход Google автоматически создаёт аккаунт в Supabase Auth. Задачи хранятся в таблице Supabase `public.tasks`; RLS-политики разрешают операции только для строк, у которых `user_id` совпадает с `auth.uid()` текущей сессии. Пароль обрабатывает Supabase Auth и приложение его не сохраняет.

Перед запуском создайте таблицу и политики из `supabase/migrations/202612120001_tasks_auth_rls.sql`, включите Email provider, настройте URL возврата и подключите Google OAuth. Полная инструкция — [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md).

Старые задачи в `localStorage` остаются на устройстве и не переносятся автоматически, поскольку их владельца нельзя подтвердить. Не помещайте секретный или `service_role` ключ в клиентский код, `.env.local`, GitHub Actions Variables или публичную сборку. Publishable key — публичный клиентский ключ, защищённый сочетанием настоящего JWT пользователя и RLS.

Политика конфиденциальности: [страница политики](https://denisovaanna20042-sys.github.io/dayflow/privacy.html).
