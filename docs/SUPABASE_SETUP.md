# Подключение Supabase к DAYFLOW

## 1. Создать проект и таблицу

1. Создайте или выберите проект в Supabase Dashboard.
2. Откройте SQL Editor и выполните [`supabase/migrations/202612120001_tasks_auth_rls.sql`](../supabase/migrations/202612120001_tasks_auth_rls.sql).
3. В Table Editor проверьте таблицу `public.tasks`, включённый RLS и четыре политики `Users can ... their own tasks`.
4. В Authentication включите Email provider и создайте два отдельных тестовых аккаунта. Подтвердите тестовые адреса, если проект требует подтверждение email.

## 2. Разрешить возврат на опубликованный сайт

В Authentication → URL Configuration задайте:

- **Site URL:** `https://denisovaanna20042-sys.github.io/dayflow/`
- **Redirect URLs:** `https://denisovaanna20042-sys.github.io/dayflow/`
- Для локальной проверки дополнительно: `http://localhost:5173/**`

Путь `/dayflow/` важен: GitHub Pages публикует проект в подпапке репозитория. После смены владельца или имени репозитория обновите эти значения.

## 3. Указать клиентские параметры

Локально скопируйте `.env.example` в `.env.local` и заполните URL проекта и его **Publishable key** из Project Settings → API Keys. Перезапустите `npm run dev` после изменения `.env.local`.

Для GitHub Pages добавьте эти же имена в Settings → Secrets and variables → Actions → Variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Это клиентские значения: Vite встраивает их в публичную JavaScript-сборку. Не добавляйте сюда `service_role`, secret key, пароль базы или OAuth secret. Файл `.env.local` не коммитьте.

Старые задачи в `localStorage` намеренно не переносятся в Supabase: их владелец не подтверждён. Они останутся в браузере, но новая версия их не читает.

## 4. Проверить доступ к данным

Проверяйте только на вымышленных данных:

1. Войдите тестовым аккаунтом А, создайте задачу, проверьте строку `user_id` в `public.tasks` и сравните её с UID аккаунта А.
2. Обновите страницу и войдите под А в другом браузере: задача должна остаться.
3. Выйдите и войдите под Б: Б должен видеть только свои строки. Вернитесь под А и проверьте, что его строка осталась, а запись Б не появилась.
4. Выйдите: приложение должно показывать форму входа, личные задачи должны быть скрыты.
5. В SQL Editor или Table Editor убедитесь, что у `anon` нет доступа к строкам, а все операции `authenticated` ограничены `auth.uid() = user_id`.

Пока проект и тестовые аккаунты не настроены, публичная версия не может проверить пароль или хранить новые задачи в облаке.
