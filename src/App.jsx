import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { authRepository } from '@/lib/authRepository';
import { createTask, taskRepository } from '@/lib/taskRepository';

const pad = (value) => String(value).padStart(2, '0');
const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

function App() {
  const today = new Date();
  const [auth, setAuth] = useState(() => authRepository.get());
  const [loginEmail, setLoginEmail] = useState(auth.email);
  const [loginPassword, setLoginPassword] = useState('');
  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [visibleMonth, setVisibleMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [tasks, setTasks] = useState(() => auth.isAuthenticated ? taskRepository.getAll(auth.email) : []);
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    if (auth.isAuthenticated) taskRepository.saveAll(tasks, auth.email);
  }, [tasks, auth.email, auth.isAuthenticated]);

  const signIn = (event) => {
    event.preventDefault();
    const email = loginEmail.trim();
    if (!email || !loginPassword) return;
    setTasks(taskRepository.getAll(email));
    const nextAuth = { email, isAuthenticated: true };
    authRepository.save(nextAuth);
    setAuth(nextAuth);
    setLoginPassword('');
  };
  const signOut = () => {
    const nextAuth = { email: auth.email, isAuthenticated: false };
    authRepository.save(nextAuth);
    setAuth(nextAuth);
    setLoginEmail(auth.email);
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
  const addTask = (event) => {
    event.preventDefault();
    const task = createTask(newTitle, selectedDate);
    if (!task) return;
    setTasks((current) => [...current, task]);
    setNewTitle('');
  };
  const saveEdit = (id) => {
    const title = editingTitle.trim();
    if (!title) return;
    setTasks((current) => current.map((task) => task.id === id ? { ...task, title } : task));
    setEditingId(null);
  };
  const openDay = (date) => {
    setSelectedDate(date);
    setPanelOpen(true);
  };
  const toggleImportant = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, isImportant: !task.isImportant } : task));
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

  if (!auth.isAuthenticated) return <main className="app-shell auth-shell">
    <header className="topbar"><div className="brand-mark" aria-hidden="true">D</div><div><h1>DAYFLOW</h1><p>Планируй свой день</p></div></header>
    <section className="auth-card" aria-labelledby="auth-title">
      <span className="eyebrow">ЛИЧНЫЙ ПЛАНИРОВЩИК</span>
      <h2 id="auth-title">Вход в DAYFLOW</h2>
      <p className="auth-description">Введите данные, чтобы открыть календарь.</p>
      <form className="auth-form" onSubmit={signIn}>
        <label htmlFor="login-email">Электронная почта</label>
        <Input id="login-email" type="email" autoComplete="email" required value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="name@example.com" />
        <label htmlFor="login-password">Пароль</label>
        <Input id="login-password" type="password" autoComplete="current-password" required value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Введите пароль" />
        <Button variant="primary" type="submit">Войти</Button>
      </form>
      <p className="auth-note">Учебный прототип: подойдут любые непустые данные. Пароль не сохраняется.</p>
    </section>
  </main>;

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark" aria-hidden="true">D</div><div className="brand-copy"><h1>DAYFLOW</h1><p>Планируй свой день</p></div><div className="account-actions"><span>{auth.email}</span><Button variant="secondary" onClick={signOut}>Выйти</Button></div></header>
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
        <div className="tasks-heading"><div className="tasks-heading-top"><Button variant="ghost" className="close-panel-button" onClick={() => setPanelOpen(false)} aria-label="Закрыть панель задач">×</Button></div><h2>{selectedLabel}</h2><p>{dayTasks.length ? `${dayTasks.length} ${dayTasks.length === 1 ? 'задача' : dayTasks.length < 5 ? 'задачи' : 'задач'}` : 'Ваш план на этот день'}</p></div>
        <form className="add-form" onSubmit={addTask}><Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Добавить задачу…" aria-label="Название новой задачи" /><Button variant="primary" type="submit" disabled={!newTitle.trim()}>Добавить</Button></form>
        <Separator className="add-separator" />
        {dayTasks.length === 0 ? <div className="empty-state"><span className="empty-icon">✦</span><strong>Пока нет задач</strong><p>Добавьте задачу, чтобы спланировать этот день.</p></div> : <ul className="task-list">{dayTasks.map((task) => <li className={`task-item${task.completed ? ' completed' : ''}${task.isImportant ? ' important' : ''}`} key={task.id}>
          <Checkbox className="complete-toggle" checked={task.completed} onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))} aria-label={task.completed ? 'Отметить невыполненной' : 'Отметить выполненной'} />
          <button className="importance-toggle" onClick={() => toggleImportant(task.id)} aria-label={task.isImportant ? 'Снять отметку важности' : 'Отметить важной'} aria-pressed={Boolean(task.isImportant)} title={task.isImportant ? 'Снять отметку важности' : 'Отметить важной'}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m8 1.5 2 4.1 4.5.7-3.25 3.2.77 4.5L8 11.9l-4.02 2.1.77-4.5L1.5 6.3 6 5.6 8 1.5Z" fill={task.isImportant ? 'currentColor' : 'none'}/></svg></button>
          {editingId === task.id ? <Input className="edit-input" autoFocus value={editingTitle} onChange={(event) => setEditingTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); saveEdit(task.id); } if (event.key === 'Escape') { setEditingId(null); setEditingTitle(task.title); } }} onBlur={() => { setEditingTitle(task.title); setEditingId(null); }} aria-label="Редактировать задачу" /> : <span className="task-title">{task.title}</span>}
          {editingId !== task.id && <Button variant="ghost" className="edit-task-button" onClick={() => { setEditingId(task.id); setEditingTitle(task.title); }} aria-label={`Редактировать задачу: ${task.title}`}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m11.7 2.3 2 2a.9.9 0 0 1 0 1.3L6 13.3l-3.5.8.8-3.5 7.7-8.3a.5.5 0 0 1 .7 0Z"/><path d="m9.8 4.2 2 2"/></svg><span>Редактировать</span></Button>}
          <Button variant="ghost" className="delete-button" onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))} aria-label={`Удалить задачу: ${task.title}`}>×</Button>
        </li>)}</ul>}
      </aside>}
    </section>
    <footer>Ваши задачи сохраняются в этом браузере</footer>
  </main>;
}

export default App;
