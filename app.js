/* A simple TODO list implementation matching the provided image */
const KEY = 'todoApp.items'
const $ = s => document.querySelector(s)

let items = []

const refs = {
  input: $('#taskInput'),
  addBtn: $('#addBtn'),
  list: $('#todoList'),
  clearBtn: $('#clearBtn')
}

function load(){
  try{ items = JSON.parse(localStorage.getItem(KEY) || '[]') }catch(e){ items = [] }
}

function save(){
  localStorage.setItem(KEY, JSON.stringify(items))
}

function render(){
  refs.list.innerHTML = ''
  if(!items.length){ refs.list.innerHTML = '<li style="color:#9aa4b2">여기에 할일이 표시됩니다</li>'; return }

  for(const it of items){
    const li = document.createElement('li')
    li.className = 'todo-item'
    li.dataset.id = it.id
    li.innerHTML = `
      <div class="left">
        <div class="check">${it.done ? '✓' : ''}</div>
        <div class="text" style="text-decoration:${it.done? 'line-through':'none'};opacity:${it.done?0.6:1}">${escapeHtml(it.text)}</div>
      </div>
      <button class="trash">🗑</button>
    `
    refs.list.appendChild(li)
  }
}

function escapeHtml(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }

function add(text){
  const t = String(text||'').trim()
  if(!t) return
  items.push({ id: Date.now().toString(), text: t, done: false })
  save(); render(); refs.input.value = ''
}

function toggleDone(id){
  const i = items.find(x=>x.id===id); if(!i) return; i.done = !i.done; save(); render()
}

function remove(id){
  items = items.filter(x=>x.id!==id); save(); render()
}

function clearAll(){
  if(!confirm('모든 항목을 삭제하시겠습니까?')) return
  items = []; save(); render()
}

refs.addBtn.addEventListener('click', ()=> add(refs.input.value))
refs.input.addEventListener('keydown', e => { if(e.key === 'Enter') add(refs.input.value) })

refs.list.addEventListener('click', e => {
  const li = e.target.closest('li.todo-item')
  if(!li) return
  if(e.target.classList.contains('check')){ toggleDone(li.dataset.id); return }
  if(e.target.classList.contains('trash')){ remove(li.dataset.id); return }
})

refs.clearBtn.addEventListener('click', clearAll)

load(); render()
