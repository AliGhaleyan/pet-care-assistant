import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/500.css'
import '@fontsource/vazirmatn/600.css'
import '@fontsource/vazirmatn/700.css'
import '@fontsource/vazirmatn/800.css'
import './style.css'

const today = new Date()
const dayOffset = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
const initialState = {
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

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('petyar-state'))
    if (saved?.pets && saved?.tasks) return { ...initialState, ...saved }
  } catch { /* use demo state */ }
  return initialState
}
const state = loadState()
const faDate = (date, options = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('fa-IR', options).format(date)
const dateLabel = (value) => {
  const date = new Date(`${value}T12:00:00`)
  if (value === dayOffset(0)) return 'امروز'
  if (value === dayOffset(1)) return 'فردا'
  return faDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
}
const petById = (id) => state.pets.find((pet) => pet.id === id)
const icon = (name) => {
  const paths = {
    paw: '<path d="M8.2 10.4c-1.5 0-2.8 1.4-2.8 3.2 0 1.3.8 2.2 2 2.2.9 0 1.7-.6 2.6-.6s1.7.6 2.6.6c1.2 0 2-.9 2-2.2 0-1.8-1.3-3.2-2.8-3.2-1 0-1.4.6-1.8.6s-.8-.6-1.8-.6Z"/><ellipse cx="5.3" cy="8.1" rx="1.5" ry="2"/><ellipse cx="9" cy="5.8" rx="1.5" ry="2"/><ellipse cx="13" cy="5.8" rx="1.5" ry="2"/><ellipse cx="16.7" cy="8.1" rx="1.5" ry="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    arrow: '<path d="m9 18 6-6-6-6"/>',
    dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.paw}</svg>`
}

function save() {
  localStorage.setItem('petyar-state', JSON.stringify({ pets: state.pets, tasks: state.tasks, selectedPet: state.selectedPet, activeTab: state.activeTab }))
}

function render() {
  const visiblePets = state.selectedPet === 'all' ? state.pets : state.pets.filter((pet) => pet.id === state.selectedPet)
  const tasks = state.tasks
    .filter((task) => visiblePets.some((pet) => pet.id === task.pet))
    .filter((task) => state.activeTab === 'all' || (state.activeTab === 'pending' ? !task.done : task.done))
    .sort((a, b) => `${a.date}-${a.time}`.localeCompare(`${b.date}-${b.time}`))
  const todayTasks = tasks.filter((task) => task.date === dayOffset(0))
  const remainingToday = state.tasks.filter((task) => task.date === dayOffset(0) && !task.done && (state.selectedPet === 'all' || task.pet === state.selectedPet)).length
  const completedToday = state.tasks.filter((task) => task.date === dayOffset(0) && task.done && (state.selectedPet === 'all' || task.pet === state.selectedPet)).length
  const nextTask = state.tasks.filter((task) => !task.done && task.date >= dayOffset(0) && (state.selectedPet === 'all' || task.pet === state.selectedPet)).sort((a, b) => `${a.date}-${a.time}`.localeCompare(`${b.date}-${b.time}`))[0]
  const greetingName = state.selectedPet === 'all' ? 'دوستِ حیوانات' : petById(state.selectedPet)?.name

  document.querySelector('#app').innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="پت‌یار، صفحهٔ اصلی"><span class="brand-mark">${icon('paw')}</span><span>پت‌یار<small>مراقبت، با خیال راحت</small></span></a>
        <div class="side-label">فضای شما</div>
        <nav class="main-nav" aria-label="ناوبری اصلی">
          <a href="#today" class="nav-link active">${icon('calendar')}<span>برنامهٔ مراقبت</span></a>
          <a href="#pets" class="nav-link" data-scroll-pets>${icon('paw')}<span>حیوان‌های من</span><span class="nav-count">${state.pets.length.toLocaleString('fa-IR')}</span></a>
        </nav>
        <div class="side-divider"></div>
        <div class="side-label pet-label">حیوان‌های من <button class="tiny-add" id="add-pet" aria-label="افزودن حیوان">${icon('plus')}</button></div>
        <div class="side-pets">${state.pets.map((pet) => `<button class="side-pet ${state.selectedPet === pet.id ? 'chosen' : ''}" data-pet="${pet.id}"><span class="mini-avatar ${pet.color}">${pet.emoji}</span><span>${pet.name}</span><span class="online-dot"></span></button>`).join('')}</div>
        <div class="sidebar-bottom"><div class="tip-icon">✦</div><p>یک کار کوچک،<br/>یک روز خوشحال‌تر.</p><span>هر قدم مراقبت مهم است.</span><div class="tip-scribble">♡</div></div>
        <div class="profile"><div class="profile-avatar">ن</div><div><strong>نگار محمدی</strong><span>سرپرست خانواده</span></div><button class="icon-button profile-more" aria-label="گزینه‌های حساب">${icon('dots')}</button></div>
      </aside>

      <main class="main-content" id="today">
        <header class="topbar"><div class="breadcrumbs">خانه <span>/</span> برنامهٔ مراقبت</div><div class="top-actions"><span class="today-date">${faDate(today)}</span><button class="avatar-stack" aria-label="اعضای خانواده"><span>ن</span><span>م</span><span class="add-member">+</span></button><button class="invite-button" id="invite">دعوت از مراقب <span>＋</span></button></div></header>
        <section class="welcome-row"><div><p class="eyebrow">${faDate(today)}</p><h1>سلام، ${greetingName} <span class="wave">✦</span></h1><p class="welcome-copy">یه نگاه به برنامه بنداز؛ امروز ${remainingToday ? `${remainingToday.toLocaleString('fa-IR')} کار` : 'کار مهمی'} برای مراقبت ${remainingToday ? 'منتظرت' : 'نداری'}.</p></div><button class="primary-button" id="open-task">${icon('plus')}<span>افزودن کار</span></button></section>
        <section class="summary-grid" aria-label="خلاصهٔ برنامه">
          <article class="summary-card summary-main"><div class="summary-top"><span class="summary-icon green-icon">${icon('check')}</span><span class="summary-kicker">برنامهٔ امروز</span><span class="summary-decoration">✳</span></div><div class="summary-number">${completedToday.toLocaleString('fa-IR')}<span> از ${(completedToday + remainingToday).toLocaleString('fa-IR')} کار انجام‌شده</span></div><div class="progress-track"><div class="progress-value" style="width:${completedToday + remainingToday ? (completedToday / (completedToday + remainingToday)) * 100 : 0}%"></div></div></article>
          <article class="summary-card"><div class="summary-top"><span class="summary-icon orange-icon">${icon('clock')}</span><span class="summary-kicker">باقی‌ماندهٔ امروز</span></div><div class="summary-number">${remainingToday.toLocaleString('fa-IR')}<span> کار</span></div><div class="summary-foot">قدم‌به‌قدم پیش می‌ریم <span>↗</span></div></article>
          <article class="summary-card"><div class="summary-top"><span class="summary-icon lilac-icon">${icon('calendar')}</span><span class="summary-kicker">نزدیک‌ترین برنامه</span></div><div class="next-appointment">${nextTask ? `<strong>${nextTask.title}</strong><span>${dateLabel(nextTask.date)}، ساعت ${nextTask.time}</span>` : '<strong>برنامه‌ای ثبت نشده</strong><span>می‌تونی یک کار تازه اضافه کنی.</span>'}</div></article>
        </section>

        <section class="content-grid">
          <div class="tasks-panel">
            <div class="section-heading"><div><h2>کارهای مراقبتی</h2><p>همه‌چیز مرتب و یک‌جا</p></div><button class="text-button" id="see-all">مشاهدهٔ همه <span>←</span></button></div>
            <div class="filter-row"><div class="filter-tabs"><button class="filter-tab ${state.activeTab === 'all' ? 'selected' : ''}" data-filter="all">همهٔ کارها</button><button class="filter-tab ${state.activeTab === 'pending' ? 'selected' : ''}" data-filter="pending">در انتظار</button><button class="filter-tab ${state.activeTab === 'done' ? 'selected' : ''}" data-filter="done">انجام‌شده</button></div><button class="pet-filter" id="pet-filter">${state.selectedPet === 'all' ? 'همهٔ حیوان‌ها' : petById(state.selectedPet)?.name}<span>⌄</span></button></div>
            <div class="task-list">${tasks.length ? tasks.map((task, index) => taskRow(task, index === 0 || task.date !== tasks[index - 1]?.date)).join('') : `<div class="empty-state"><span>🌿</span><strong>فعلاً کاری اینجا نیست</strong><p>از این فرصت برای یک بغل اضافه استفاده کن.</p><button class="text-button" id="empty-add">افزودن کار جدید ←</button></div>`}</div>
            <div class="panel-footer"><span>کارها روی همین دستگاه ذخیره می‌شوند.</span><button id="reset-demo" class="quiet-button">بازنشانی نمونه</button></div>
          </div>
          <aside class="right-column">
            <section class="pets-panel" id="pets"><div class="section-heading compact"><div><h2>حیوان‌های من</h2><p>${state.pets.length.toLocaleString('fa-IR')} رفیق دوست‌داشتنی</p></div><button class="round-add" id="add-pet-card" aria-label="افزودن حیوان">${icon('plus')}</button></div><div class="pet-cards">${state.pets.map((pet) => `<button class="pet-card ${state.selectedPet === pet.id ? 'pet-selected' : ''}" data-pet="${pet.id}"><span class="pet-avatar ${pet.color}">${pet.emoji}<i></i></span><span class="pet-card-info"><strong>${pet.name}</strong><small>${pet.kind} · ${pet.age}</small><small>${pet.detail}</small></span><span class="pet-arrow">${icon('arrow')}</span></button>`).join('')}</div><button class="add-pet-link" id="add-pet-link">${icon('plus')} افزودن حیوان جدید</button></section>
            <section class="care-note"><div class="note-top"><span class="note-sparkle">✳</span><span>یادآوری دوستانه</span></div><h3>هر حیوان،<br/>برنامهٔ خودش رو داره.</h3><p>یادآوری دارو یا مراقبت را طبق برنامه‌ای که دامپزشک‌تان داده ثبت کنید.</p><span class="note-paw">${icon('paw')}</span></section>
            <section class="privacy-note"><span>🔒</span><p>اطلاعات حیوان‌های شما فقط روی همین دستگاه ذخیره می‌شود.</p></section>
          </aside>
        </section>
        <footer class="app-footer">ساخته‌شده با عشق برای دوست‌های پشمالو <span>♡</span><span class="footer-disclaimer">پت‌یار جایگزین نظر دامپزشک نیست.</span></footer>
      </main>
    </div>
    <dialog id="task-dialog" class="modal"><form id="task-form" method="dialog"><div class="modal-heading"><div><span class="modal-kicker">برنامهٔ تازه</span><h2>یک کار مراقبتی اضافه کن</h2></div><button type="button" class="modal-close" data-close aria-label="بستن">×</button></div><label>عنوان کار<input name="title" required maxlength="60" placeholder="مثلاً پیاده‌روی عصر" /></label><div class="form-row"><label>برای کدام حیوان؟<select name="pet" required>${state.pets.map((pet) => `<option value="${pet.id}">${pet.emoji} ${pet.name}</option>`).join('')}</select></label><label>نوع کار<select name="kind"><option>مراقبت</option><option>غذا</option><option>فعالیت</option><option>دارو</option><option>نظافت</option><option>دامپزشکی</option></select></label></div><div class="form-row"><label>تاریخ<input type="date" name="date" value="${dayOffset(0)}" required /></label><label>ساعت<input type="time" name="time" value="09:00" required /></label></div><p class="form-hint">یادآوری‌ها طبق اطلاعاتی که خودت وارد می‌کنی ثبت می‌شن.</p><button class="primary-button modal-submit" type="submit">${icon('plus')} افزودن به برنامه</button></form></dialog>
    <dialog id="pet-dialog" class="modal"><form id="pet-form" method="dialog"><div class="modal-heading"><div><span class="modal-kicker">عضو تازهٔ خانواده</span><h2>حیوان جدید اضافه کن</h2></div><button type="button" class="modal-close" data-close aria-label="بستن">×</button></div><label>اسم حیوان<input name="name" required maxlength="30" placeholder="مثلاً برفی" /></label><div class="form-row"><label>گونه<select name="species"><option value="سگ">🐕 سگ</option><option value="گربه">🐈 گربه</option></select></label><label>سن<input name="age" placeholder="مثلاً ۲ ساله" maxlength="20" /></label></div><button class="primary-button modal-submit" type="submit">افزودن به خانواده</button></form></dialog>
    <div class="toast" role="status" aria-live="polite"></div>
  `
  bindEvents()
}

function taskRow(task, showDate) {
  const pet = petById(task.pet)
  return `${showDate ? `<div class="date-divider"><span>${dateLabel(task.date)}</span><i></i></div>` : ''}<article class="task-row ${task.done ? 'is-done' : ''}"><button class="task-check ${task.done ? 'checked' : ''}" data-toggle="${task.id}" aria-label="${task.done ? 'علامت‌گذاری به‌عنوان انجام‌نشده' : 'ثبت انجام کار'}">${task.done ? icon('check') : ''}</button><div class="task-copy"><strong>${task.title}</strong><span>${pet?.emoji || '🐾'} ${pet?.name || ''} <i>·</i> ${task.kind}</span></div><div class="task-time ${task.done ? 'time-done' : ''}">${task.done ? '<span>انجام شد</span>' : `${icon('clock')} ${task.time}`}</div><button class="task-menu" data-remove="${task.id}" aria-label="حذف کار">×</button></article>`
}

let toastTimer
function toast(message) {
  const el = document.querySelector('.toast')
  el.textContent = message
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400)
}
function showDialog(id) { document.querySelector(id).showModal() }
function closeDialog(button) { button.closest('dialog').close() }
function bindEvents() {
  document.querySelectorAll('[data-pet]').forEach((button) => button.addEventListener('click', () => {
    state.selectedPet = state.selectedPet === button.dataset.pet ? 'all' : button.dataset.pet
    save(); render()
  }))
  document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => { state.activeTab = button.dataset.filter; save(); render() }))
  document.querySelectorAll('[data-toggle]').forEach((button) => button.addEventListener('click', () => {
    const task = state.tasks.find((item) => item.id === button.dataset.toggle)
    task.done = !task.done
    save(); render(); toast(task.done ? 'آفرین! این کار ثبت شد ✨' : 'کار به برنامه برگشت.')
  }))
  document.querySelectorAll('[data-remove]').forEach((button) => button.addEventListener('click', () => {
    const task = state.tasks.find((item) => item.id === button.dataset.remove)
    if (confirm(`«${task.title}» از برنامه حذف شود؟`)) { state.tasks = state.tasks.filter((item) => item.id !== task.id); save(); render(); toast('کار از برنامه حذف شد.') }
  }))
  document.querySelector('#open-task')?.addEventListener('click', () => showDialog('#task-dialog'))
  document.querySelector('#empty-add')?.addEventListener('click', () => showDialog('#task-dialog'))
  document.querySelector('#see-all')?.addEventListener('click', () => { state.activeTab = 'all'; save(); render() })
  document.querySelector('#pet-filter')?.addEventListener('click', () => {
    const current = state.selectedPet
    const options = ['all', ...state.pets.map((pet) => pet.id)]
    state.selectedPet = options[(options.indexOf(current) + 1) % options.length]
    save(); render()
  })
  document.querySelectorAll('#add-pet, #add-pet-card, #add-pet-link').forEach((button) => button.addEventListener('click', () => showDialog('#pet-dialog')))
  document.querySelector('#invite')?.addEventListener('click', () => toast('دعوت از مراقب به‌زودی در دسترس قرار می‌گیرد.'))
  document.querySelector('[data-scroll-pets]')?.addEventListener('click', (event) => { event.preventDefault(); document.querySelector('#pets').scrollIntoView({ behavior: 'smooth' }) })
  document.querySelector('#reset-demo')?.addEventListener('click', () => { localStorage.removeItem('petyar-state'); location.reload() })
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => closeDialog(button)))
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close() }))
  document.querySelector('#task-form')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    state.tasks.push({ id: `task-${Date.now()}`, pet: data.get('pet'), title: data.get('title').trim(), kind: data.get('kind'), date: data.get('date'), time: data.get('time').replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]), done: false })
    save(); document.querySelector('#task-dialog').close(); render(); toast('کار جدید به برنامه اضافه شد.')
  })
  document.querySelector('#pet-form')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const id = `pet-${Date.now()}`
    const isCat = data.get('species') === 'گربه'
    state.pets.push({ id, name: data.get('name').trim(), kind: `${data.get('species')} · عضو جدید`, age: data.get('age') || 'سن ثبت نشده', emoji: isCat ? '🐈' : '🐕', color: isCat ? 'lilac' : 'peach', detail: 'به‌تازگی اضافه شده' })
    save(); document.querySelector('#pet-dialog').close(); state.selectedPet = id; render(); toast(`${data.get('name')} به خانواده اضافه شد 💛`)
  })
}

render()
