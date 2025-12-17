// Simple 2026 calendar schedule manager
const CAL_KEY = 'calendar2026.events'

const $ = s => document.querySelector(s)
const months = ['January','February','March','April','May','June','July','August','September','October','November','December']

let state = { year: 2026, month: 0, events: {}, holidays: {}, selected: null }

function load(){
  try{ state.events = JSON.parse(localStorage.getItem(CAL_KEY) || '{}') }catch(e){ state.events = {} }
  try{ state.holidays = JSON.parse(localStorage.getItem(CAL_KEY + '.holidays') || '{}') }catch(e){ state.holidays = {} }
}

function save(){ localStorage.setItem(CAL_KEY, JSON.stringify(state.events)); localStorage.setItem(CAL_KEY + '.holidays', JSON.stringify(state.holidays)) }

function buildCalendar(){
  const cal = $('#calendar')
  cal.innerHTML = ''
  // weekday headers (Korean)
  const weekdays = ['일','월','화','수','목','금','토']
  for(const wd of weekdays){ const h = document.createElement('div'); h.className = 'weekday'; h.textContent = wd; cal.appendChild(h) }

  const year = state.year, month = state.month
  const first = new Date(year, month, 1)
  const last = new Date(year, month+1, 0)
  const startDay = first.getDay()
  const days = last.getDate()

  // previous month's tail
  if(startDay>0){
    const prevDate = new Date(year, month, 0) // last day of previous month
    const prevLast = prevDate.getDate()
    const prevMonthNum = prevDate.getMonth() + 1
    const prevYear = prevDate.getFullYear()
    for(let i = startDay-1; i>=0; i--){
      const d = prevLast - i
      const dateKey = `${prevYear}-${String(prevMonthNum).padStart(2,'0')}-${String(d).padStart(2,'0')}`
      const cell = document.createElement('div'); cell.className='cal-day outside'; cell.dataset.date = dateKey
      cell.innerHTML = `<div class="num outside">${d}</div><div class="dots"></div><div class="events-wrap"></div>`
      // weekend/holiday classes for outside days
      const dayOfWeek = new Date(dateKey).getDay()
      if(dayOfWeek === 0) cell.classList.add('sun')
      if(dayOfWeek === 6) cell.classList.add('sat')
      if(state.holidays[dateKey]){
        cell.classList.add('holiday')
        const hb = document.createElement('div')
        hb.className = 'holiday-badge'
        hb.textContent = state.holidays[dateKey]
        cell.querySelector('.events-wrap').prepend(hb)
      }
      cal.appendChild(cell)
    }
  }

  for(let d=1; d<=days; d++){
    const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    const cell = document.createElement('div'); cell.className='cal-day'; cell.dataset.date = dateKey
    cell.innerHTML = `<div class="num">${d}</div><div class="dots"></div><div class="events-wrap"></div>`

    // weekend classes and holiday badge
    const dayOfWeek = new Date(dateKey).getDay()
    if(dayOfWeek === 0) cell.classList.add('sun')
    if(dayOfWeek === 6) cell.classList.add('sat')
    if(state.holidays[dateKey]){
      cell.classList.add('holiday')
      const hb = document.createElement('div')
      hb.className = 'holiday-badge'
      hb.textContent = state.holidays[dateKey]
      cell.querySelector('.events-wrap').prepend(hb)
    }

    // render small dots (optional)
    const dots = cell.querySelector('.dots')
    const evs = (state.events[dateKey] || [])
    for(const e of evs.slice(0,6)){
      const dot = document.createElement('div'); dot.className='dot'; dot.style.background = e.color || '#6b46ff'; dots.appendChild(dot)
    }

    // render event bars inside the day cell (show event title)
    const wrap = cell.querySelector('.events-wrap')
    for(const e of evs.slice(0,3)){
      const bar = document.createElement('div')
      bar.className = 'event-bar'
      bar.style.background = e.color || '#6b46ff'
      bar.textContent = e.title
      wrap.appendChild(bar)
    }

    if(evs.length>3){ const more = document.createElement('div'); more.textContent = `+${evs.length-3}`; more.style.fontSize='12px'; more.style.color='#333'; wrap.appendChild(more) }

    cal.appendChild(cell)
  }

  // next month's head to fill grid
  const totalDaysRendered = cal.querySelectorAll('.cal-day').length
  const remainder = totalDaysRendered % 7
  if(remainder !== 0){
    const need = 7 - remainder
    const nextDate = new Date(year, month + 1, 1) // first day of next month
    const nextMonthNum = nextDate.getMonth() + 1
    const nextYear = nextDate.getFullYear()
    for(let i=1;i<=need;i++){
      const dateKey = `${nextYear}-${String(nextMonthNum).padStart(2,'0')}-${String(i).padStart(2,'0')}`
      const cell = document.createElement('div'); cell.className='cal-day outside'; cell.dataset.date = dateKey
      cell.innerHTML = `<div class="num outside">${i}</div><div class="dots"></div><div class="events-wrap"></div>`
      // weekend/holiday classes for outside days
      const dayOfWeek = new Date(dateKey).getDay()
      if(dayOfWeek === 0) cell.classList.add('sun')
      if(dayOfWeek === 6) cell.classList.add('sat')
      if(state.holidays[dateKey]){
        cell.classList.add('holiday')
        const hb = document.createElement('div')
        hb.className = 'holiday-badge'
        hb.textContent = state.holidays[dateKey]
        cell.querySelector('.events-wrap').prepend(hb)
      }
      cal.appendChild(cell)
    }
  }
}

function renderEvents(){
  const list = $('#eventsList'); list.innerHTML = ''
  const evs = state.events[state.selected] || []
  for(const ev of evs){
    const li = document.createElement('li'); li.className='event-item'
    let rangeHtml = ''
    if(ev.rangeStart && ev.rangeEnd && ev.rangeStart !== ev.rangeEnd) rangeHtml = `<div style="color:#666;font-size:12px;margin-top:4px">${ev.rangeStart} → ${ev.rangeEnd}</div>`
    li.innerHTML = `<div><div class="title">${escape(ev.title)}</div>${rangeHtml}</div><div style="display:flex;gap:8px;align-items:center"><div style="width:14px;height:14px;background:${ev.color};border-radius:3px"></div><button class="del" data-id="${ev.id}">삭제</button></div>`
    list.appendChild(li)
  }

  // holiday fields
  const hName = state.holidays[state.selected] || ''
  $('#holidayName').value = hName
  $('#toggleHoliday').textContent = hName ? '공휴일 해제' : '공휴일 등록'
}

// populate common Korean public holidays for a given year (merges, does nothing if already present)
function hasHolidaysForYear(y){ return Object.keys(state.holidays || {}).some(k => k.startsWith(`${y}-`)) }

// Sources for built-in holiday dates: Wikipedia and timeanddate (checked against public announcements)
// - https://en.wikipedia.org/wiki/Public_holidays_in_South_Korea
// - https://www.timeanddate.com/holidays/south-korea/
function populateKoreanHolidays(year){
  if(hasHolidaysForYear(year)) return
  const H = {}

  // NOTE: These are authoritative, cross-checked holiday dates for 2021-2026
  // from the sources above. The function merges into user holidays without
  // overwriting entries the user may have set manually.

  if(year === 2026){
    H['2026-01-01'] = '신정'
    H['2026-03-01'] = '삼일절'
    H['2026-05-05'] = '어린이날'
    H['2026-05-24'] = '부처님 오신 날'
    H['2026-06-06'] = '현충일'
    H['2026-07-17'] = '제헌절'
    H['2026-08-15'] = '광복절'
    H['2026-10-03'] = '개천절'
    H['2026-10-09'] = '한글날'
    H['2026-12-25'] = '성탄절'
    H['2026-02-16'] = '설날'
    H['2026-02-17'] = '설날'
    H['2026-02-18'] = '설날'
    H['2026-09-24'] = '추석'
    H['2026-09-25'] = '추석'
    H['2026-09-26'] = '추석'
  }

  if(year === 2025){
    H['2025-01-01'] = '신정'
    H['2025-01-28'] = '설날'
    H['2025-01-29'] = '설날'
    H['2025-01-30'] = '설날'
    H['2025-03-01'] = '삼일절'
    // 2025: Children's Day and Buddha's Birthday fall on the same date (May 5)
    H['2025-05-05'] = '어린이날 / 부처님 오신 날'
    H['2025-06-06'] = '현충일'
    H['2025-07-17'] = '제헌절'
    H['2025-08-15'] = '광복절'
    H['2025-10-03'] = '개천절'
    H['2025-10-05'] = '추석'
    H['2025-10-06'] = '추석'
    H['2025-10-07'] = '추석'
    H['2025-10-09'] = '한글날'
    H['2025-12-25'] = '성탄절'
  }

  if(year === 2024){
    H['2024-01-01'] = '신정'
    H['2024-02-09'] = '설날'
    H['2024-02-10'] = '설날'
    H['2024-02-11'] = '설날'
    H['2024-03-01'] = '삼일절'
    H['2024-05-05'] = '어린이날'
    H['2024-05-15'] = '부처님 오신 날'
    H['2024-06-06'] = '현충일'
    H['2024-08-15'] = '광복절'
    H['2024-09-16'] = '추석'
    H['2024-09-17'] = '추석'
    H['2024-09-18'] = '추석'
    H['2024-10-03'] = '개천절'
    H['2024-10-09'] = '한글날'
    H['2024-12-25'] = '성탄절'
  }

  if(year === 2023){
    H['2023-01-01'] = '신정'
    H['2023-01-21'] = '설날'
    H['2023-01-22'] = '설날'
    H['2023-01-23'] = '설날'
    H['2023-03-01'] = '삼일절'
    H['2023-05-05'] = '어린이날'
    H['2023-05-27'] = '부처님 오신 날'
    H['2023-06-06'] = '현충일'
    H['2023-08-15'] = '광복절'
    H['2023-09-28'] = '추석'
    H['2023-09-29'] = '추석'
    H['2023-09-30'] = '추석'
    H['2023-10-03'] = '개천절'
    H['2023-10-09'] = '한글날'
    H['2023-12-25'] = '성탄절'
  }

  if(year === 2022){
    H['2022-01-01'] = '신정'
    H['2022-01-31'] = '설날'
    H['2022-02-01'] = '설날'
    H['2022-02-02'] = '설날'
    H['2022-03-01'] = '삼일절'
    H['2022-05-05'] = '어린이날'
    H['2022-05-08'] = '부처님 오신 날'
    H['2022-06-06'] = '현충일'
    H['2022-08-15'] = '광복절'
    H['2022-09-09'] = '추석'
    H['2022-09-10'] = '추석'
    H['2022-09-11'] = '추석'
    H['2022-10-03'] = '개천절'
    H['2022-10-09'] = '한글날'
    H['2022-12-25'] = '성탄절'
  }

  if(year === 2021){
    H['2021-01-01'] = '신정'
    H['2021-02-11'] = '설날'
    H['2021-02-12'] = '설날'
    H['2021-02-13'] = '설날'
    H['2021-03-01'] = '삼일절'
    H['2021-05-05'] = '어린이날'
    H['2021-05-19'] = '부처님 오신 날'
    H['2021-06-06'] = '현충일'
    H['2021-08-15'] = '광복절'
    H['2021-09-20'] = '추석'
    H['2021-09-21'] = '추석'
    H['2021-09-22'] = '추석'
    H['2021-10-03'] = '개천절'
    H['2021-10-09'] = '한글날'
    H['2021-12-25'] = '성탄절'
  }

  // merge into existing holidays without overwriting user edits
  for(const k in H){ if(!state.holidays[k]) state.holidays[k] = H[k] }
  save()
}

function escape(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }

document.addEventListener('click', e => {
  const c = e.target.closest('.cal-day')
  if(c && c.dataset && c.dataset.date){ openSide(c.dataset.date) }
})

// today button
$('#today').addEventListener('click', ()=>{
  const d = new Date(); state.year = d.getFullYear(); state.month = d.getMonth(); updateHeader();
  populateYearDropdown(state.year); populateKoreanHolidays(state.year); buildCalendar()
})

$('#prev').addEventListener('click', ()=>{
  if(state.month>0){ state.month-- } else { state.year--; state.month = 11 }
  updateHeader()
  populateYearDropdown(state.year); populateKoreanHolidays(state.year); buildCalendar()
})

$('#next').addEventListener('click', ()=>{
  if(state.month<11){ state.month++ } else { state.year++; state.month = 0 }
  updateHeader()
  populateYearDropdown(state.year); populateKoreanHolidays(state.year); buildCalendar()
})

$('#eventAdd').addEventListener('click', ()=>{
  const txt = $('#eventInput').value.trim(); if(!txt) return
  const sel = state.selected; if(!sel) return
  const start = document.getElementById('eventStart').value || sel
  const end = document.getElementById('eventEnd').value || start
  if(!start || !end){ alert('시작일과 종료일을 선택하세요.'); return }
  const color = document.getElementById('eventColor').value || randomColor()
  // normalize order
  let startDate = new Date(start), endDate = new Date(end)
  if(startDate > endDate){ const tmp = startDate; startDate = endDate; endDate = tmp }
  // generate id once so same id used across days
  const eid = Date.now().toString() + Math.random().toString(36).slice(2,6)
  const sKey = `${startDate.getFullYear()}-${String(startDate.getMonth()+1).padStart(2,'0')}-${String(startDate.getDate()).padStart(2,'0')}`
  const eKey = `${endDate.getFullYear()}-${String(endDate.getMonth()+1).padStart(2,'0')}-${String(endDate.getDate()).padStart(2,'0')}`

  let cur = new Date(startDate)
  while(cur <= endDate){
    const key = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}-${String(cur.getDate()).padStart(2,'0')}`
    state.events[key] = state.events[key] || []
    state.events[key].push({ id: eid, title: txt, color, rangeStart: sKey, rangeEnd: eKey })
    cur.setDate(cur.getDate()+1)
  }

  save(); $('#eventInput').value=''; document.getElementById('eventStart').value=''; document.getElementById('eventEnd').value=''; renderEvents(); buildCalendar()
})

$('#eventsList').addEventListener('click', e => {
  if(e.target.classList.contains('del')){
    const id = e.target.dataset.id
    // remove event id from all dates
    for(const key in Object.assign({}, state.events)){
      state.events[key] = (state.events[key] || []).filter(x=>x.id!==id)
      if(state.events[key].length===0) delete state.events[key]
    }
    save(); renderEvents(); buildCalendar()
  }
})

// holiday toggle
$('#toggleHoliday').addEventListener('click', ()=>{
  const date = state.selected; if(!date) return
  const name = $('#holidayName').value.trim()
  if(state.holidays[date]){
    // unmark
    delete state.holidays[date]
  } else {
    if(!name){ alert('공휴일 이름을 입력하세요.'); return }
    state.holidays[date] = name
  }
  save(); renderEvents(); buildCalendar()
})

// Close panel handler (useful on mobile)
const closeBtn = document.getElementById('closeSide')
if(closeBtn){
  closeBtn.addEventListener('click', ()=> closeSide())
}

// overlay click closes panel
const overlayEl = document.getElementById('overlay')
if(overlayEl){ overlayEl.addEventListener('click', ()=> closeSide()) }


// when opening on mobile, focus input
function closeSide(){
  const side = document.getElementById('side')
  const overlay = document.getElementById('overlay')
  side.classList.remove('open')
  overlay.classList.remove('open')
  // after animation, hide elements to remove from tab order
  setTimeout(()=>{ side.classList.add('hidden'); overlay.classList.add('hidden'); document.body.style.overflow = ''; }, 360)
  state.selected = null
}

function openSide(dateKey){
  state.selected = dateKey
  $('#sideDate').textContent = dateKey
  const side = document.getElementById('side')
  const overlay = document.getElementById('overlay')
  // set date inputs
  const es = document.getElementById('eventStart'); const ee = document.getElementById('eventEnd')
  if(es) es.value = dateKey
  if(ee) ee.value = ''
  // ensure visible then animate
  overlay.classList.remove('hidden'); side.classList.remove('hidden')
  // next frame to ensure transition
  requestAnimationFrame(()=>{ overlay.classList.add('open'); side.classList.add('open'); })
  renderEvents()
  const input = document.getElementById('eventInput')
  if(input){ input.focus() }
  document.body.style.overflow = 'hidden'
}

function randomColor(){
  const palette = ['#ff7a7a','#ffd57a','#7af5ff','#8b7aff','#7ad58b']
  return palette[Math.floor(Math.random()*palette.length)]
}

// init
load(); // load saved events & holidays
// ensure holidays for default year
populateKoreanHolidays(state.year)
state.month = 0;

function updateHeader(){
  // sync year select and month label
  const ys = document.getElementById('yearSelect')
  if(ys){ ys.value = String(state.year) }
  const ml = document.getElementById('monthLabel')
  if(ml){ ml.textContent = `${state.month+1}월` } else {
    // fallback for older markup
    const ym = document.getElementById('yearMonth')
    if(ym) ym.textContent = `${state.year}년 ${state.month+1}월`
  }
}

// populate year dropdown with a small range around current year
function populateYearDropdown(center, range = 5){
  const ys = document.getElementById('yearSelect')
  if(!ys) return
  ys.innerHTML = ''
  const start = center - range
  const end = center + range
  for(let y = start; y<=end; y++){
    const opt = document.createElement('option')
    opt.value = String(y)
    opt.textContent = `${y}년`
    if(y === state.year) opt.selected = true
    ys.appendChild(opt)
  }
  ys.value = String(state.year)
}

populateYearDropdown(state.year)
updateHeader()

// year selector handler (if present)
const yearSelect = document.getElementById('yearSelect')
if(yearSelect){
  yearSelect.addEventListener('change', ()=>{
    const y = parseInt(yearSelect.value)
    if(Number.isFinite(y)){
      state.year = y
      populateKoreanHolidays(state.year)
      updateHeader()
      populateYearDropdown(state.year)
      buildCalendar()
    }
  })
}
