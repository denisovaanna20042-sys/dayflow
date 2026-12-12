import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { authRepository } from '@/lib/authRepository';
import { getOAuthRedirectUrl } from '@/lib/oauthRedirect';
import { supabaseConfigured } from '@/lib/supabaseClient';
import { createTask, taskRepository } from '@/lib/taskRepository';
import { formatTaskCount } from '@/lib/formatTaskCount';

const pad = (value) => String(value).padStart(2, '0');
const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

function App() {
  const today = new Date();
  const [auth, setAuth] = useState({ loading: true, user: null });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authMode, setAuthMode] = useState('signIn');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authErrorField, setAuthErrorField] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [visibleMonth, setVisibleMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [taskState, setTaskState] = useState({ ownerId: null, tasks: [] });
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskBusy, setTaskBusy] = useState(false);
  const [taskError, setTaskError] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);

  const tasks = auth.user && taskState.ownerId === auth.user.id ? taskState.tasks : [];
  const showAuthError = (message, field) => {
    setAuthError(message);
    setAuthErrorField(field);
  };

  useEffect(() => {
    if (!supabaseConfigured) {
      setAuth({ loading: false, user: null });
      return undefined;
    }
    try {
      return authRepository.subscribe((user) => setAuth({ loading: false, user }));
    } catch {
      setAuth({ loading: false, user: null });
      showAuthError('Не удалось восстановить сессию. Обновите страницу и попробуйте снова.', 'email');
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (auth.loading) return undefined;
    if (!auth.user) {
      setTaskState({ ownerId: null, tasks: [] });
      setTasksLoading(false);
      setTaskError('');
      return undefined;
    }
    let active = true;
    setTasksLoading(true);
    setTaskError('');
    taskRepository.getAll(auth.user.id)
      .then((loadedTasks) => {
        if (active) setTaskState({ ownerId: auth.user.id, tasks: loadedTasks });
      })
      .catch(() => {
        if (active) setTaskError('Не удалось загрузить задачи. Проверьте подключение и повторите попытку.');
      })
      .finally(() => {
        if (active) setTasksLoading(false);
      });
    return () => { active = false; };
  }, [auth.loading, auth.user?.id]);

  const authenticate = async (event) => {
    event.preventDefault();
    if (authBusy) return;
    const emailInput = event.currentTarget.elements.namedItem('email');
    const passwordInput = event.currentTarget.elements.namedItem('password');
    if (emailInput.validity.valueMissing) {
      showAuthError('Введите адрес почты.', 'email');
      return;
    }
    if (emailInput.validity.typeMismatch) {
      showAuthError('Проверьте данные почтового адреса.', 'email');
      return;
    }
    if (passwordInput.validity.valueMissing) {
      showAuthError('Введите пароль.', 'password');
      return;
    }
    const email = loginEmail.trim();
    setAuthBusy(true);
    setAuthError('');
    setAuthErrorField('');
    setAuthNotice('');
    try {
      if (authMode === 'signUp') {
        const result = await authRepository.signUp(email, loginPassword);
        if (!result.session) setAuthNotice('Аккаунт создан. Проверьте почту и подтвердите адрес, чтобы войти.');
      } else {
        await authRepository.signIn(email, loginPassword);
      }
      setLoginPassword('');
    } catch (error) {
      if (authMode === 'signUp' && error?.code === 'email_address_not_authorized') {
        showAuthError('Письмо не отправлено: владельцу приложения нужно настроить почтовую отправку в Supabase.', 'email');
      } else if (authMode === 'signUp' && error?.code === 'over_email_send_rate_limit') {
        showAuthError('Слишком много запросов на регистрацию. Попробуйте снова позже.', 'email');
      } else if (authMode === 'signUp' && error?.code === 'weak_password') {
        showAuthError('Придумайте более надёжный пароль и попробуйте снова.', 'password');
      } else if (authMode === 'signIn' && error?.code === 'email_not_confirmed') {
        showAuthError('Подтвердите адрес по ссылке из письма, затем войдите.', 'email');
      } else if (authMode === 'signIn') {
        showAuthError('Неверная почта или пароль. Пожалуйста, попробуйте снова.', 'password');
      } else {
        showAuthError('Не удалось создать аккаунт. Проверьте данные; если аккаунт уже есть, выберите «Войти».', 'email');
      }
    } finally {
      setAuthBusy(false);
    }
  };
  const signInWithGoogle = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthError('');
    setAuthErrorField('');
    setAuthNotice('');
    try {
      await authRepository.signInWithGoogle(getOAuthRedirectUrl(import.meta.env.BASE_URL, window.location.href));
    } catch {
      showAuthError('Не удалось начать вход через Google. Проверьте настройки OAuth и попробуйте ещё раз.', 'google');
      setAuthBusy(false);
    }
  };
  const signOut = async () => {
    setAuthError('');
    try {
      await authRepository.signOut();
      setLoginPassword('');
    } catch {
      setAuthError('Не удалось завершить сеанс. Проверьте подключение и повторите попытку.');
    }
  };

  const saveTaskChange = async (operation, nextTasks) => {
    if (!auth.user || taskBusy || tasksLoading) return false;
    setTaskBusy(true);
    setTaskError('');
    try {
      await operation();
      setTaskState({ ownerId: auth.user.id, tasks: nextTasks });
      return true;
    } catch {
      setTaskError('Не удалось сохранить изменения. Ваш ввод сохранён на экране — попробуйте ещё раз.');
      return false;
    } finally {
      setTaskBusy(false);
    }
  };

  const moveMonth = (amount) => {
    const next = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1);
    setVisibleMonth(next);
    setSelectedDate(dateKey(next));
  };
  const goToday = () => {
    const now = new Date();
    setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(dateKey(now));
  };
  const addTask = async (event) => {
    event.preventDefault();
    const task = createTask(newTitle, selectedDate);
    if (!task) return;
    const saved = await saveTaskChange(
      () => taskRepository.insert(task, auth.user.id),
      [...tasks, task],
    );
    if (saved) setNewTitle('');
  };
  const saveEdit = async (id) => {
    const title = editingTitle.trim();
    if (!title) return;
    const updatedTask = tasks.find((task) => task.id === id);
    if (!updatedTask) return;
    const nextTask = { ...updatedTask, title };
    const saved = await saveTaskChange(
      () => taskRepository.update(nextTask, auth.user.id),
      tasks.map((task) => task.id === id ? nextTask : task),
    );
    if (saved) setEditingId(null);
  };
  const openDay = (date) => {
    setSelectedDate(date);
    setPanelOpen(true);
  };
  const toggleImportant = async (id) => {
    const currentTask = tasks.find((task) => task.id === id);
    if (!currentTask) return;
    const nextTask = { ...currentTask, isImportant: !currentTask.isImportant };
    await saveTaskChange(
      () => taskRepository.update(nextTask, auth.user.id),
      tasks.map((task) => task.id === id ? nextTask : task),
    );
  };
  const toggleCompleted = async (id) => {
    const currentTask = tasks.find((task) => task.id === id);
    if (!currentTask) return;
    const nextTask = { ...currentTask, completed: !currentTask.completed };
    await saveTaskChange(
      () => taskRepository.update(nextTask, auth.user.id),
      tasks.map((task) => task.id === id ? nextTask : task),
    );
  };
  const deleteTask = async (id) => {
    await saveTaskChange(
      () => taskRepository.remove(id, auth.user.id),
      tasks.filter((task) => task.id !== id),
    );
  };

  const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [...Array(mondayOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (calendarCells.length % 7) calendarCells.push(null);
  const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(visibleMonth);
  const selectedLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(parseDate(selectedDate));
  const dayTasks = tasks.filter((task) => task.date === selectedDate);
  const tasksByDate = new Map();
  tasks.forEach((task) => {
    const dateTasks = tasksByDate.get(task.date) || [];
    dateTasks.push(task);
    tasksByDate.set(task.date, dateTasks);
  });
  tasksByDate.forEach((dateTasks) => {
    dateTasks.sort((a, b) => Number(Boolean(b.isImportant)) - Number(Boolean(a.isImportant)));
  });

  if (auth.loading) return <main className="app-shell auth-shell">
    <header className="topbar"><div className="brand-mark" aria-hidden="true">D</div><div><h1>DAYFLOW</h1><p>Планируй свой день</p></div></header>
    <section className="auth-card" aria-live="polite"><p>Проверяем сеанс…</p></section>
  </main>;

  if (!auth.user) return <main className="app-shell auth-shell">
    <header className="topbar"><div className="brand-mark" aria-hidden="true">D</div><div><h1>DAYFLOW</h1><p>Планируй свой день</p></div></header>
    <section className="auth-card" aria-labelledby="auth-title">
      <span className="eyebrow">ЛИЧНЫЙ ПЛАНИРОВЩИК</span>
      <h2 id="auth-title">{authMode === 'signUp' ? 'Создать аккаунт' : 'Вход в DAYFLOW'}</h2>
      <p className="auth-description">{authMode === 'signUp' ? 'Зарегистрируйтесь по email и паролю или используйте Google.' : 'Войдите по email и паролю или через Google.'}</p>
      {supabaseConfigured ? <form className="auth-form" noValidate onSubmit={authenticate}>
        <label htmlFor="login-email">Электронная почта</label>
        <Input id="login-email" name="email" type="email" autoComplete="email" required value={loginEmail} onChange={(event) => { setLoginEmail(event.target.value); setAuthError(''); setAuthErrorField(''); setAuthNotice(''); }} placeholder="name@example.com" disabled={authBusy} />
        {authErrorField === 'email' && <p className="auth-feedback auth-feedback-error" role="alert">{authError}</p>}
        <label htmlFor="login-password">Пароль</label>
        <Input id="login-password" name="password" type="password" autoComplete={authMode === 'signUp' ? 'new-password' : 'current-password'} required value={loginPassword} onChange={(event) => { setLoginPassword(event.target.value); setAuthError(''); setAuthErrorField(''); setAuthNotice(''); }} placeholder={authMode === 'signUp' ? 'Придумайте пароль' : 'Введите пароль'} disabled={authBusy} />
        {authErrorField === 'password' && <p className="auth-feedback auth-feedback-error" role="alert">{authError}</p>}
        <Button variant="primary" type="submit" disabled={authBusy}>{authBusy ? (authMode === 'signUp' ? 'Создаём аккаунт…' : 'Входим…') : (authMode === 'signUp' ? 'Зарегистрироваться' : 'Войти')}</Button>
      </form> : <p className="auth-error" role="alert">Вход пока не настроен. Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY в настройки окружения приложения.</p>}
      {authNotice && <p className="auth-feedback auth-feedback-success" role="status">{authNotice}</p>}
      {supabaseConfigured && <button className="auth-mode-toggle" type="button" disabled={authBusy} onClick={() => { setAuthMode(authMode === 'signUp' ? 'signIn' : 'signUp'); setAuthError(''); setAuthErrorField(''); setAuthNotice(''); }}>
        <span>{authMode === 'signUp' ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?'}</span> {authMode === 'signUp' ? 'Войти' : 'Зарегистрироваться'}
      </button>}
      {supabaseConfigured && <div className="auth-social">
        <div className="auth-divider" aria-hidden="true"><span>или</span></div>
        <Button variant="secondary" type="button" className="google-sign-in" disabled={authBusy} onClick={signInWithGoogle}>{authBusy ? 'Подключаем Google…' : 'Продолжить с Google'}</Button>
        {authErrorField === 'google' && <p className="auth-feedback auth-feedback-error" role="alert">{authError}</p>}
      </div>}
      <p className="auth-note">При регистрации по email может потребоваться подтверждение почты. Первый вход через Google создаёт аккаунт автоматически.</p>
      <p className="privacy-link-wrap"><a className="privacy-link" href={`${import.meta.env.BASE_URL}privacy.html`}>Политика конфиденциальности</a></p>
    </section>
  </main>;

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark" aria-hidden="true">D</div><div className="brand-copy"><h1>DAYFLOW</h1><p>Планируй свой день</p></div><div className="account-actions"><span>{auth.user.email}</span><Button variant="secondary" onClick={signOut}>Выйти</Button></div></header>
    <section className={`workspace${panelOpen ? ' panel-open' : ' calendar-expanded'}`} aria-label="Календарь и задачи">
      <div className="calendar-panel">
        <div className="calendar-heading">
          <div><span className="eyebrow">КАЛЕНДАРЬ</span><h2>{monthLabel}</h2></div>
          <div className="calendar-actions">
            <Button className="today-button" onClick={goToday}>Сегодня</Button>
            <Button className="icon-button" aria-label="Предыдущий месяц" onClick={() => moveMonth(-1)}>‹</Button>
            <Button className="icon-button" aria-label="Следующий месяц" onClick={() => moveMonth(1)}>›</Button>
          </div>
        </div>
        <div className="calendar-grid weekday-row">{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => <div key={day}>{day}</div>)}</div>
        <div className="calendar-grid date-grid">{calendarCells.map((day, index) => {
          if (!day) return <div className="date-cell empty" key={`empty-${index}`} />;
          const key = dateKey(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day));
          const isToday = key === dateKey(today);
          const dateTasks = tasksByDate.get(key) || [];
          return <div key={key} className="date-cell">
            <Button variant="date" className={`date-number${key === selectedDate ? ' selected' : ''}${isToday ? ' is-today' : ''}`} onClick={() => openDay(key)} aria-pressed={key === selectedDate}>{day}</Button>
            <div className="calendar-day-tasks">{dateTasks.slice(0, 3).map((task) => <Button variant="task" key={task.id} className={`calendar-task${task.completed ? ' completed' : ''}${task.isImportant ? ' important' : ''}`} onClick={() => openDay(key)} title={task.title} aria-label={`${task.isImportant ? 'Важная, ' : ''}${task.completed ? 'выполнена' : 'не выполнена'}: ${task.title}`}><span className="calendar-task-title">{task.title}</span></Button>)}{dateTasks.length > 3 && <span className="calendar-more">+{dateTasks.length - 3} ещё</span>}</div>
          </div>;
        })}</div>
      </div>
      {panelOpen && <aside className="tasks-panel">
        <div className="tasks-heading"><div className="tasks-heading-top"><Button variant="ghost" className="close-panel-button" onClick={() => setPanelOpen(false)} aria-label="Закрыть панель задач">×</Button></div><h2>{selectedLabel}</h2><p>{formatTaskCount(dayTasks.length)}</p></div>
        {taskError && <p className="task-error" role="alert">{taskError}</p>}
        <form className="add-form" onSubmit={addTask}><Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Название задачи" aria-label="Название задачи" maxLength={300} disabled={tasksLoading || taskBusy} /><Button variant="primary" type="submit" disabled={!newTitle.trim() || tasksLoading || taskBusy}>Сохранить</Button></form>
        <Separator className="add-separator" />
        {tasksLoading ? <div className="empty-state" role="status">Загружаем ваши задачи…</div> : dayTasks.length === 0 ? <div className="empty-state"><span className="empty-icon">✦</span><strong>Пока нет задач</strong><p>Добавьте задачу, чтобы спланировать этот день.</p></div> : <ul className="task-list">{dayTasks.map((task) => <li className={`task-item${task.completed ? ' completed' : ''}${task.isImportant ? ' important' : ''}`} key={task.id}>
          <Checkbox className="complete-toggle" checked={task.completed} onChange={() => toggleCompleted(task.id)} disabled={taskBusy} aria-label={task.completed ? 'Отметить невыполненной' : 'Отметить выполненной'} />
          <button className="importance-toggle" onClick={() => toggleImportant(task.id)} disabled={taskBusy} aria-label={task.isImportant ? 'Снять отметку важности' : 'Отметить важной'} aria-pressed={Boolean(task.isImportant)} title={task.isImportant ? 'Снять отметку важности' : 'Отметить важной'}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m8 1.5 2 4.1 4.5.7-3.25 3.2.77 4.5L8 11.9l-4.02 2.1.77-4.5L1.5 6.3 6 5.6 8 1.5Z" fill={task.isImportant ? 'currentColor' : 'none'}/></svg></button>
          {editingId === task.id ? <Input className="edit-input" autoFocus value={editingTitle} maxLength={300} disabled={taskBusy} onChange={(event) => setEditingTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); saveEdit(task.id); } if (event.key === 'Escape') { setEditingId(null); setEditingTitle(task.title); } }} onBlur={(event) => { if (!taskBusy && event.relatedTarget?.dataset?.saveEdit !== 'true') { setEditingTitle(task.title); setEditingId(null); } }} aria-label="Редактировать задачу" /> : <span className="task-title">{task.title}</span>}
          {editingId !== task.id && <Button variant="ghost" className="edit-task-button" disabled={taskBusy} onClick={() => { setEditingId(task.id); setEditingTitle(task.title); }} aria-label={`Редактировать задачу: ${task.title}`}><svg viewBox="0 0 16 16"><path d="m11.7 2.3 2 2a.9.9 0 0 1 0 1.3L6 13.3l-3.5.8.8-3.5 7.7-8.3a.5.5 0 0 1 .7 0Z"/><path d="m9.8 4.2 2 2"/></svg><span>Редактировать</span></Button>}
          {editingId === task.id
            ? <Button variant="ghost" className="delete-button save-edit-button" data-save-edit="true" disabled={taskBusy || !editingTitle.trim()} onMouseDown={(event) => event.preventDefault()} onClick={() => saveEdit(task.id)} aria-label={`Сохранить задачу: ${task.title}`} title="Сохранить"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.2 3.1 3.1L13 4.8"/></svg></Button>
            : <Button variant="ghost" className="delete-button" disabled={taskBusy} onClick={() => deleteTask(task.id)} aria-label={`Удалить задачу: ${task.title}`}>×</Button>}
        </li>)}</ul>}
      </aside>}
    </section>
    <footer>Ваши задачи сохраняются в вашем аккаунте</footer>
  </main>;
}

export default App;
