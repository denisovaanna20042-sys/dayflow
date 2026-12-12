# Подключение Supabase к DAYFLOW

## 1. Создать проект и таблицу

1. Создайте или выберите проект в Supabase Dashboard.
2. Откройте SQL Editor и выполните [`supabase/migrations/202612120001_tasks_auth_rls.sql`](../supabase/migrations/202612120001_tasks_auth_rls.sql).
3. В Table Editor проверьте таблицу `public.tasks`, включённый RLS и четыре политики `Users can ... their own tasks`.
4. В Authentication включите Email provider и разрешите создание новых пользователей.
5. Для проверки email/password создайте два учебных аккаунта в Authentication → Users и отметьте **Auto confirm user**.

Для публичной регистрации с подтверждением почты настройте собственный SMTP в настройках Authentication. Встроенная отправка Supabase подходит для тестирования: она ограничена адресами участников команды и лимитом отправки. Без собственного SMTP регистрация по email для произвольных Gmail может не получить письмо; вход через Google остаётся отдельным доступным способом.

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

## 4. Настроить вход и создание аккаунта через Google

### Google Cloud

1. Создайте проект в [Google Cloud Console](https://console.cloud.google.com/).
2. В Google Auth Platform укажите название приложения DAYFLOW и выберите аудиторию **External**.
3. В Clients создайте OAuth client ID типа **Web application**.
4. В **Authorized JavaScript origins** укажите origin сайта без `/dayflow/`: `https://denisovaanna20042-sys.github.io`. Для локального запуска добавьте `http://localhost:5173`.
5. В **Authorized redirect URIs** укажите callback вашего Supabase проекта: `https://arlukruwkqoqupshjlao.supabase.co/auth/v1/callback`.
6. Сохраните Client ID и Client Secret. Secret в приложении, `.env.local`, GitHub и чаты не помещайте.

### Supabase

1. В Authentication → Sign In / Providers откройте **Google** и включите провайдер.
2. Вставьте Client ID и Client Secret в поля Google provider в Supabase, затем сохраните.
3. Убедитесь, что **Allow new users to sign up** включено. Первый успешный вход Google создаст пользователя в Supabase Auth автоматически.
4. Для тестового режима Google Cloud добавьте адреса тестировщиков в список **Test users**. В этом режиме войти смогут только они. Для входа любых Google-пользователей переключите приложение в **In production**. Google может потребовать проверку бренда или подтверждение домена до публичного использования.
5. В Google Auth Platform → Branding укажите главную страницу `https://denisovaanna20042-sys.github.io/dayflow/` и политику конфиденциальности `https://denisovaanna20042-sys.github.io/dayflow/privacy.html`. Не загружайте логотип, если не готовы пройти проверку бренда.
6. Сайт DAYFLOW в Supabase URL Configuration должен оставаться указанным как Site URL, а Google callback — добавленным в Authorized redirect URIs.

OAuth Client Secret хранится только в Supabase. В публичной сборке передаётся кнопка входа, а не секрет: браузер вызывает `supabase.auth.signInWithOAuth({ provider: 'google' })` и возвращается на путь GitHub Pages `/dayflow/`.

## 5. Проверить доступ к данным и вход

Проверяйте только на вымышленных данных:

1. Войдите тестовым аккаунтом А, создайте задачу, проверьте строку `user_id` в `public.tasks` и сравните её с UID аккаунта А.
2. Обновите страницу и войдите под А в другом браузере: задача должна остаться.
3. Выйдите и войдите под Б: Б должен видеть только свои строки. Вернитесь под А и проверьте, что его строка осталась, а запись Б не появилась.
4. Откройте приватное окно и войдите Google-аккаунтом, который ещё не использовался в DAYFLOW. Убедитесь, что Google возвращает на `/dayflow/` и создаёт новый аккаунт.
5. Выйдите: приложение должно показывать форму входа, личные задачи должны быть скрыты.
6. В SQL Editor или Table Editor убедитесь, что у `anon` нет доступа к строкам, а все операции `authenticated` ограничены `auth.uid() = user_id`.

Пока проект и тестовые аккаунты не настроены, публичная версия не может проверить пароль или хранить новые задачи в облаке.
