import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import DatePicker from 'react-multi-date-picker'
import DateObject from 'react-date-object'
import persian from 'react-date-object/calendars/persian'
import gregorian from 'react-date-object/calendars/gregorian'
import persianFa from 'react-date-object/locales/persian_fa'
import gregorianFa from 'react-date-object/locales/gregorian_fa'
import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/500.css'
import '@fontsource/vazirmatn/600.css'
import '@fontsource/vazirmatn/700.css'
import '@fontsource/vazirmatn/800.css'
import 'react-multi-date-picker/styles/layouts/mobile.css'
import './datepicker.css'
import './style.css'

type Pet = {
  id: string
  name: string
  kind: string
  age: string
  emoji: string
  color: 'peach' | 'lilac'
  detail: string
}
type Task = {
  id: string
  pet: string
  title: string
  kind: string
  date: string // Gregorian YYYY-MM-DD for stable storage and sorting
  time: string
  done: boolean
}
type Filter = 'all' | 'pending' | 'done'
type PetFilter = 'all' | string
type IconName = 'paw' | 'plus' | 'check' | 'clock' | 'calendar' | 'arrow' | 'dots'
type AppState = { pets: Pet[]; tasks: Task[]; selectedPet: PetFilter; activeTab: Filter }
type TaskFormState = { title: string; pet: string; kind: string; date: string; time: string }
type PetFormState = { name: string; species: 'سگ' | 'گربه'; age: string }

const STORAGE_KEY = 'petyar-state'
const toIsoDay = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
const dayOffset = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return toIsoDay(date)
}
const initialState: AppState = {
  selectedPet: 'all',
  activeTab: 'all',
  pets: [
    { id: 'milo', name: 'میلو', kind: 'سگ · پامرانین', age: '۳ ساله', emoji: '🐕', color: 'peach', detail: 'آخرین ویزیت: ۱۸ آبان' },
    { id: 'luna', name: 'لونا', kind: 'گربه · موکوتاه', age: '۲ ساله', emoji: '🐈', color: 'lilac', detail: 'آخرین ویزیت: ۲ آذر' },
  ],
  tasks: [
    { id: 't1', pet: 'milo', title: 'صبحانهٔ میلو', kind: 'غذا', date: dayOffset(0), time: '۰۸:۰۰', done: true },
    { id: 't2', pet: 'luna', title: 'غذای صبح لونا', kind: 'غذا', date: dayOffset(0), time: '۰۸:۳۰', done: true },
    { id: 't3', pet: 'milo', title: 'پیاده‌روی عصر', kind: 'فعالیت', date: dayOffset(0), time: '۱۸:۰۰', done: false },
    { id: 't4', pet: 'luna', title: 'یادآوری داروی تجویزشده', kind: 'دارو', date: dayOffset(0), time: '۲۰:۰۰', done: false },
    { id: 't5', pet: 'milo', title: 'چکاپ دوره‌ای', kind: 'دامپزشکی', date: dayOffset(1), time: '۱۱:۳۰', done: false },
    { id: 't6', pet: 'luna', title: 'رسیدگی به موها', kind: 'نظافت', date: dayOffset(2), time: '۱۷:۰۰', done: false },
  ],
}

const dateFromIso = (iso: string) => new DateObject({ date: iso, format: 'YYYY-MM-DD', calendar: gregorian, locale: gregorianFa })
const dateToIso = (date: DateObject) => new DateObject(date).convert(gregorian, gregorianFa).format('YYYY-MM-DD').replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)) )
const formatFaDate = (date: Date, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('fa-IR', options).format(date)
const dateLabel = (iso: string) => {
  if (iso === dayOffset(0)) return 'امروز'
  if (iso === dayOffset(1)) return 'فردا'
  return formatFaDate(new Date(`${iso}T12:00:00`), { weekday: 'long', day: 'numeric', month: 'long' })
}
const timeToFa = (value: string) => value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

function loadState(): AppState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as Partial<AppState> | null
    if (saved?.pets && saved?.tasks) return { ...initialState, ...saved }
  } catch {
    // Ignore invalid or unavailable local storage and show the sample data.
  }
  return initialState
}

function Icon({ name }: { name: IconName }) {
  const shapes: Record<IconName, ReactNode> = {
    paw: <><path d="M8.2 10.4c-1.5 0-2.8 1.4-2.8 3.2 0 1.3.8 2.2 2 2.2.9 0 1.7-.6 2.6-.6s1.7.6 2.6.6c1.2 0 2-.9 2-2.2 0-1.8-1.3-3.2-2.8-3.2-1 0-1.4.6-1.8.6s-.8-.6-1.8-.6Z"/><ellipse cx="5.3" cy="8.1" rx="1.5" ry="2"/><ellipse cx="9" cy="5.8" rx="1.5" ry="2"/><ellipse cx="13" cy="5.8" rx="1.5" ry="2"/><ellipse cx="16.7" cy="8.1" rx="1.5" ry="2"/></>,
    plus: <path d="M12 5v14M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    dots: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true">{shapes[name]}</svg>
}

function App() {
  const [appState, setAppState] = useState<AppState>(loadState)
  const [taskOpen, setTaskOpen] = useState(false)
  const [petOpen, setPetOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const taskDialogRef = useRef<HTMLDialogElement>(null)
  const petDialogRef = useRef<HTMLDialogElement>(null)
  const [taskForm, setTaskForm] = useState<TaskFormState>({ title: '', pet: 'milo', kind: 'مراقبت', date: dayOffset(0), time: '09:00' })
  const [petForm, setPetForm] = useState<PetFormState>({ name: '', species: 'سگ', age: '' })
  const { pets, tasks, selectedPet, activeTab } = appState
  const today = new Date()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState))
    } catch {
      setToastMessage('ذخیره‌سازی در این مرورگر در دسترس نیست.')
    }
  }, [appState])

  useEffect(() => {
    const dialog = taskDialogRef.current
    if (!dialog) return
    if (taskOpen && !dialog.open) dialog.showModal()
    if (!taskOpen && dialog.open) dialog.close()
  }, [taskOpen])

  useEffect(() => {
    const dialog = petDialogRef.current
    if (!dialog) return
    if (petOpen && !dialog.open) dialog.showModal()
    if (!petOpen && dialog.open) dialog.close()
  }, [petOpen])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(''), 2400)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const petById = (id: string) => pets.find((pet) => pet.id === id)
  const visiblePets = selectedPet === 'all' ? pets : pets.filter((pet) => pet.id === selectedPet)
  const visibleTasks = useMemo(() => tasks
    .filter((task) => visiblePets.some((pet) => pet.id === task.pet))
    .filter((task) => activeTab === 'all' || (activeTab === 'pending' ? !task.done : task.done))
    .sort((a, b) => `${a.date}-${a.time}`.localeCompare(`${b.date}-${b.time}`)), [tasks, visiblePets, activeTab])
  const remainingToday = tasks.filter((task) => task.date === dayOffset(0) && !task.done && (selectedPet === 'all' || task.pet === selectedPet)).length
  const completedToday = tasks.filter((task) => task.date === dayOffset(0) && task.done && (selectedPet === 'all' || task.pet === selectedPet)).length
  const nextTask = tasks.filter((task) => !task.done && task.date >= dayOffset(0) && (selectedPet === 'all' || task.pet === selectedPet)).sort((a, b) => `${a.date}-${a.time}`.localeCompare(`${b.date}-${b.time}`))[0]
  const greetingName = selectedPet === 'all' ? 'دوستِ حیوانات' : petById(selectedPet)?.name

  const updateState = (updates: Partial<AppState>) => setAppState((current) => ({ ...current, ...updates }))
  const setFilter = (value: Filter) => updateState({ activeTab: value })
  const selectPet = (id: string) => updateState({ selectedPet: selectedPet === id ? 'all' : id })
  const showTaskDialog = () => {
    setTaskForm((current) => ({ ...current, pet: selectedPet !== 'all' ? selectedPet : pets[0]?.id || '', date: dayOffset(0) }))
    setTaskOpen(true)
  }
  const showPetDialog = () => setPetOpen(true)
  const closeTaskDialog = () => setTaskOpen(false)
  const closePetDialog = () => setPetOpen(false)

  function handleTaskSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const task: Task = {
      id: `task-${Date.now()}`,
      pet: taskForm.pet,
      title: taskForm.title.trim(),
      kind: taskForm.kind,
      date: taskForm.date,
      time: timeToFa(taskForm.time),
      done: false,
    }
    updateState({ tasks: [...tasks, task] })
    closeTaskDialog()
    setTaskForm((current) => ({ ...current, title: '' }))
    setToastMessage('کار جدید به برنامه اضافه شد.')
  }

  function handlePetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const id = `pet-${Date.now()}`
    const isCat = petForm.species === 'گربه'
    const newPet: Pet = {
      id,
      name: petForm.name.trim(),
      kind: `${petForm.species} · عضو جدید`,
      age: petForm.age.trim() || 'سن ثبت نشده',
      emoji: isCat ? '🐈' : '🐕',
      color: isCat ? 'lilac' : 'peach',
      detail: 'به‌تازگی اضافه شده',
    }
    updateState({ pets: [...pets, newPet], selectedPet: id })
    closePetDialog()
    setPetForm({ name: '', species: 'سگ', age: '' })
    setToastMessage(`${newPet.name} به خانواده اضافه شد 💛`)
  }

  function toggleTask(id: string) {
    const updated = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task)
    const changed = tasks.find((task) => task.id === id)
    updateState({ tasks: updated })
    setToastMessage(changed?.done ? 'کار به برنامه برگشت.' : 'آفرین! این کار ثبت شد ✨')
  }

  function removeTask(id: string) {
    const task = tasks.find((item) => item.id === id)
    if (!task || !window.confirm(`«${task.title}» از برنامه حذف شود؟`)) return
    updateState({ tasks: tasks.filter((item) => item.id !== id) })
    setToastMessage('کار از برنامه حذف شد.')
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY)
    setAppState(initialState)
    setToastMessage('نمونه به حالت اولیه برگشت.')
  }

  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>, close: () => void) => {
    if (event.target === event.currentTarget) close()
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#today" aria-label="پت‌یار، صفحهٔ اصلی"><span className="brand-mark"><Icon name="paw" /></span><span>پت‌یار<small>مراقبت، با خیال راحت</small></span></a>
        <div className="side-label">فضای شما</div>
        <nav className="main-nav" aria-label="ناوبری اصلی">
          <a href="#today" className="nav-link active"><Icon name="calendar" /><span>برنامهٔ مراقبت</span></a>
          <a href="#pets" className="nav-link" onClick={(event) => { event.preventDefault(); document.querySelector('#pets')?.scrollIntoView({ behavior: 'smooth' }) }}><Icon name="paw" /><span>حیوان‌های من</span><span className="nav-count">{pets.length.toLocaleString('fa-IR')}</span></a>
        </nav>
        <div className="side-divider" />
        <div className="side-label pet-label">حیوان‌های من <button type="button" className="tiny-add" onClick={showPetDialog} aria-label="افزودن حیوان"><Icon name="plus" /></button></div>
        <div className="side-pets">{pets.map((pet) => <button type="button" className={`side-pet ${selectedPet === pet.id ? 'chosen' : ''}`} key={pet.id} onClick={() => selectPet(pet.id)}><span className={`mini-avatar ${pet.color}`}>{pet.emoji}</span><span>{pet.name}</span><span className="online-dot" /></button>)}</div>
        <div className="sidebar-bottom"><div className="tip-icon">✦</div><p>یک کار کوچک،<br />یک روز خوشحال‌تر.</p><span>هر قدم مراقبت مهم است.</span><div className="tip-scribble">♡</div></div>
        <div className="profile"><div className="profile-avatar">ن</div><div><strong>نگار محمدی</strong><span>سرپرست خانواده</span></div><button type="button" className="icon-button profile-more" aria-label="گزینه‌های حساب"><Icon name="dots" /></button></div>
      </aside>

      <main className="main-content" id="today">
        <header className="topbar"><div className="breadcrumbs">خانه <span>/</span> برنامهٔ مراقبت</div><div className="top-actions"><span className="today-date">{formatFaDate(today)}</span><button type="button" className="avatar-stack" aria-label="اعضای خانواده"><span>ن</span><span>م</span><span className="add-member">+</span></button><button type="button" className="invite-button" onClick={() => setToastMessage('دعوت از مراقب به‌زودی در دسترس قرار می‌گیرد.')}>دعوت از مراقب <span>＋</span></button></div></header>
        <section className="welcome-row"><div><p className="eyebrow">{formatFaDate(today)}</p><h1>سلام، {greetingName} <span className="wave">✦</span></h1><p className="welcome-copy">یه نگاه به برنامه بنداز؛ امروز {remainingToday ? `${remainingToday.toLocaleString('fa-IR')} کار` : 'کار مهمی'} برای مراقبت {remainingToday ? 'منتظرت' : 'نداری'}.</p></div><button type="button" className="primary-button" onClick={showTaskDialog}><Icon name="plus" /><span>افزودن کار</span></button></section>
        <section className="summary-grid" aria-label="خلاصهٔ برنامه">
          <article className="summary-card summary-main"><div className="summary-top"><span className="summary-icon green-icon"><Icon name="check" /></span><span className="summary-kicker">برنامهٔ امروز</span><span className="summary-decoration">✳</span></div><div className="summary-number">{completedToday.toLocaleString('fa-IR')}<span> از {(completedToday + remainingToday).toLocaleString('fa-IR')} کار انجام‌شده</span></div><div className="progress-track"><div className="progress-value" style={{ width: `${completedToday + remainingToday ? (completedToday / (completedToday + remainingToday)) * 100 : 0}%` }} /></div></article>
          <article className="summary-card"><div className="summary-top"><span className="summary-icon orange-icon"><Icon name="clock" /></span><span className="summary-kicker">باقی‌ماندهٔ امروز</span></div><div className="summary-number">{remainingToday.toLocaleString('fa-IR')}<span> کار</span></div><div className="summary-foot">قدم‌به‌قدم پیش می‌ریم <span>↗</span></div></article>
          <article className="summary-card"><div className="summary-top"><span className="summary-icon lilac-icon"><Icon name="calendar" /></span><span className="summary-kicker">نزدیک‌ترین برنامه</span></div><div className="next-appointment">{nextTask ? <><strong>{nextTask.title}</strong><span>{dateLabel(nextTask.date)}، ساعت {nextTask.time}</span></> : <><strong>برنامه‌ای ثبت نشده</strong><span>می‌تونی یک کار تازه اضافه کنی.</span></>}</div></article>
        </section>

        <section className="content-grid">
          <div className="tasks-panel">
            <div className="section-heading"><div><h2>کارهای مراقبتی</h2><p>همه‌چیز مرتب و یک‌جا</p></div><button type="button" className="text-button" onClick={() => setFilter('all')}>مشاهدهٔ همه <span>←</span></button></div>
            <div className="filter-row"><div className="filter-tabs"><button type="button" className={`filter-tab ${activeTab === 'all' ? 'selected' : ''}`} onClick={() => setFilter('all')}>همهٔ کارها</button><button type="button" className={`filter-tab ${activeTab === 'pending' ? 'selected' : ''}`} onClick={() => setFilter('pending')}>در انتظار</button><button type="button" className={`filter-tab ${activeTab === 'done' ? 'selected' : ''}`} onClick={() => setFilter('done')}>انجام‌شده</button></div><button type="button" className="pet-filter" onClick={() => { const options = ['all', ...pets.map((pet) => pet.id)]; updateState({ selectedPet: options[(options.indexOf(selectedPet) + 1) % options.length] }) }}>{selectedPet === 'all' ? 'همهٔ حیوان‌ها' : petById(selectedPet)?.name}<span>⌄</span></button></div>
            <div className="task-list">{visibleTasks.length ? visibleTasks.map((task, index) => <TaskRow key={task.id} task={task} pet={petById(task.pet)} showDate={index === 0 || task.date !== visibleTasks[index - 1]?.date} onToggle={toggleTask} onRemove={removeTask} />) : <div className="empty-state"><span>🌿</span><strong>فعلاً کاری اینجا نیست</strong><p>از این فرصت برای یک بغل اضافه استفاده کن.</p><button type="button" className="text-button" onClick={showTaskDialog}>افزودن کار جدید ←</button></div>}</div>
            <div className="panel-footer"><span>کارها روی همین دستگاه ذخیره می‌شوند.</span><button type="button" onClick={resetDemo} className="quiet-button">بازنشانی نمونه</button></div>
          </div>
          <aside className="right-column">
            <section className="pets-panel" id="pets"><div className="section-heading compact"><div><h2>حیوان‌های من</h2><p>{pets.length.toLocaleString('fa-IR')} رفیق دوست‌داشتنی</p></div><button type="button" className="round-add" onClick={showPetDialog} aria-label="افزودن حیوان"><Icon name="plus" /></button></div><div className="pet-cards">{pets.map((pet) => <button type="button" className={`pet-card ${selectedPet === pet.id ? 'pet-selected' : ''}`} key={pet.id} onClick={() => selectPet(pet.id)}><span className={`pet-avatar ${pet.color}`}>{pet.emoji}<i /></span><span className="pet-card-info"><strong>{pet.name}</strong><small>{pet.kind} · {pet.age}</small><small>{pet.detail}</small></span><span className="pet-arrow"><Icon name="arrow" /></span></button>)}</div><button type="button" className="add-pet-link" onClick={showPetDialog}><Icon name="plus" /> افزودن حیوان جدید</button></section>
            <section className="care-note"><div className="note-top"><span className="note-sparkle">✳</span><span>یادآوری دوستانه</span></div><h3>هر حیوان،<br />برنامهٔ خودش رو داره.</h3><p>یادآوری دارو یا مراقبت را طبق برنامه‌ای که دامپزشک‌تان داده ثبت کنید.</p><span className="note-paw"><Icon name="paw" /></span></section>
            <section className="privacy-note"><span>🔒</span><p>اطلاعات حیوان‌های شما فقط روی همین دستگاه ذخیره می‌شود.</p></section>
          </aside>
        </section>
        <footer className="app-footer">ساخته‌شده با عشق برای دوست‌های پشمالو <span>♡</span><span className="footer-disclaimer">پت‌یار جایگزین نظر دامپزشک نیست.</span></footer>
      </main>

      <dialog ref={taskDialogRef} className="modal" onCancel={(event) => { event.preventDefault(); closeTaskDialog() }} onClick={(event) => closeOnBackdrop(event, closeTaskDialog)}><form onSubmit={handleTaskSubmit}><div className="modal-heading"><div><span className="modal-kicker">برنامهٔ تازه</span><h2>یک کار مراقبتی اضافه کن</h2></div><button type="button" className="modal-close" onClick={closeTaskDialog} aria-label="بستن">×</button></div><label>عنوان کار<input name="title" required maxLength={60} placeholder="مثلاً پیاده‌روی عصر" value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} /></label><div className="form-row"><label>برای کدام حیوان؟<select name="pet" required value={taskForm.pet} onChange={(event) => setTaskForm({ ...taskForm, pet: event.target.value })}>{pets.map((pet) => <option key={pet.id} value={pet.id}>{pet.emoji} {pet.name}</option>)}</select></label><label>نوع کار<select name="kind" value={taskForm.kind} onChange={(event) => setTaskForm({ ...taskForm, kind: event.target.value })}>{['مراقبت', 'غذا', 'فعالیت', 'دارو', 'نظافت', 'دامپزشکی'].map((kind) => <option key={kind}>{kind}</option>)}</select></label></div><label className="date-field-label">تاریخ (تقویم شمسی)<DatePicker value={dateFromIso(taskForm.date)} onChange={(date) => { if (date) setTaskForm((current) => ({ ...current, date: dateToIso(date) })) }} calendar={persian} locale={persianFa} format="YYYY/MM/DD" calendarPosition="bottom-right" inputClass="date-picker-input" containerClassName="date-picker-container" placeholder="انتخاب تاریخ" /></label><label>ساعت<input type="time" name="time" required value={taskForm.time} onChange={(event) => setTaskForm({ ...taskForm, time: event.target.value })} /></label><p className="form-hint">یادآوری‌ها طبق اطلاعاتی که خودت وارد می‌کنی ثبت می‌شن.</p><button className="primary-button modal-submit" type="submit"><Icon name="plus" /> افزودن به برنامه</button></form></dialog>

      <dialog ref={petDialogRef} className="modal" onCancel={(event) => { event.preventDefault(); closePetDialog() }} onClick={(event) => closeOnBackdrop(event, closePetDialog)}><form onSubmit={handlePetSubmit}><div className="modal-heading"><div><span className="modal-kicker">عضو تازهٔ خانواده</span><h2>حیوان جدید اضافه کن</h2></div><button type="button" className="modal-close" onClick={closePetDialog} aria-label="بستن">×</button></div><label>اسم حیوان<input name="name" required maxLength={30} placeholder="مثلاً برفی" value={petForm.name} onChange={(event) => setPetForm({ ...petForm, name: event.target.value })} /></label><div className="form-row"><label>گونه<select name="species" value={petForm.species} onChange={(event) => setPetForm({ ...petForm, species: event.target.value as PetFormState['species'] })}><option value="سگ">🐕 سگ</option><option value="گربه">🐈 گربه</option></select></label><label>سن<input name="age" placeholder="مثلاً ۲ ساله" maxLength={20} value={petForm.age} onChange={(event) => setPetForm({ ...petForm, age: event.target.value })} /></label></div><button className="primary-button modal-submit" type="submit">افزودن به خانواده</button></form></dialog>
      <div className={`toast ${toastMessage ? 'show' : ''}`} role="status" aria-live="polite">{toastMessage}</div>
    </div>
  )
}

function TaskRow({ task, pet, showDate, onToggle, onRemove }: { task: Task; pet?: Pet; showDate: boolean; onToggle: (id: string) => void; onRemove: (id: string) => void }) {
  return <>
    {showDate && <div className="date-divider"><span>{dateLabel(task.date)}</span><i /></div>}
    <article className={`task-row ${task.done ? 'is-done' : ''}`}><button type="button" className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => onToggle(task.id)} aria-label={task.done ? 'علامت‌گذاری به‌عنوان انجام‌نشده' : 'ثبت انجام کار'}>{task.done && <Icon name="check" />}</button><div className="task-copy"><strong>{task.title}</strong><span>{pet?.emoji || '🐾'} {pet?.name || ''} <i>·</i> {task.kind}</span></div><div className={`task-time ${task.done ? 'time-done' : ''}`}>{task.done ? <span>انجام شد</span> : <><Icon name="clock" /> {task.time}</>}</div><button type="button" className="task-menu" onClick={() => onRemove(task.id)} aria-label="حذف کار">×</button></article>
  </>
}

export default App

const rootElement = document.getElementById('app')
if (!rootElement) throw new Error('Missing #app root element')
createRoot(rootElement).render(<App />)
