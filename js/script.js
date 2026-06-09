const books = [
  {title:'The Midnight Library',author:'Matt Haig',genre:'Fiction',rating:5,review:'A warm, thoughtful read.',readAgain:true,color:'#ff9ab6',coverData:'',pdfData:''},
  {title:'Dune',author:'Frank Herbert',genre:'Sci-Fi',rating:5,review:'Epic and complex.',readAgain:true,color:'#ffd166',coverData:'',pdfData:''},
  {title:'The Hobbit',author:'J.R.R. Tolkien',genre:'Fantasy',rating:4,review:'A classic adventure.',readAgain:false,color:'#b2f7d4',coverData:'',pdfData:''},
]

const shelf = document.getElementById('shelf')
const modal = document.getElementById('modal')
const modalBook = document.getElementById('modalBook')
const modalMeta = document.getElementById('modalMeta')
const modalClose = document.getElementById('modalClose')
const bgCanvas = document.getElementById('bgCanvas')
const room = document.querySelector('.room')
const addBtn = document.getElementById('addBtn')
const addModal = document.getElementById('addModal')
const addClose = document.getElementById('addClose')
const addCancel = document.getElementById('addCancel')
const addForm = document.getElementById('addForm')
const clearBtn = document.getElementById('clearBtn')
const coverFileInput = addForm.querySelector('[name="coverFile"]')
const coverDataInput = addForm.querySelector('[name="coverData"]')
const pdfFileInput = addForm.querySelector('[name="pdfFile"]')
const pdfDataInput = addForm.querySelector('[name="pdfData"]')
const pdfFileName = document.getElementById('pdfFileName')
const coverImagePreview = document.getElementById('coverImagePreview')
const profilePhoto = document.getElementById('profilePhoto')
const profileInput = document.getElementById('profileInput')

function createBookNode(book, i){
  const el = document.createElement('div')
  el.className = 'book motion'
  el.innerHTML = `
    <div class="book-inner" data-index="${i}">
      <div class="spine" style="background:${shadeColor(book.color,-12)}"></div>
      <div class="cover" style="background:${book.color}">
        ${book.coverData? `<img class="cover-img" src="${escapeHtml(book.coverData)}" alt="${escapeHtml(book.title)} cover"/>` : ''}
        <div class="rating-badge">${book.rating?book.rating+'★':''}</div>
        <div class="genre-tag">${book.genre?escapeHtml(book.genre):''}</div>
        <div class="title">${escapeHtml(book.title)}</div>
        <div class="author">${escapeHtml(book.author)}</div>
      </div>
    </div>
  `
  el.style.animationDelay = (Math.random()*2) + 's'
  return el
}

function render(){
  shelf.innerHTML = ''
  books.forEach((b,i)=>{
    const node = createBookNode(b,i)
    node.setAttribute('draggable','true')
    node.dataset.index = i
    // drag events
    node.addEventListener('dragstart', e=>{
      node.classList.add('dragging')
      e.dataTransfer.setData('text/plain', String(i))
      e.dataTransfer.effectAllowed = 'move'
    })
    node.addEventListener('dragend', ()=>{node.classList.remove('dragging')})
    shelf.appendChild(node)
  })
}

// Simple particle/dust system on canvas
function startParticles(){
  if(!bgCanvas) return
  bgCanvas.width = bgCanvas.offsetWidth
  bgCanvas.height = bgCanvas.offsetHeight
  const ctx = bgCanvas.getContext('2d')
  const particles = []
  for(let i=0;i<60;i++){
    particles.push({x:Math.random()*bgCanvas.width,y:Math.random()*bgCanvas.height, r:Math.random()*1.8+0.6, v:Math.random()*0.2+0.05, a:Math.random()*0.8+0.2})
  }
  function draw(){
    ctx.clearRect(0,0,bgCanvas.width,bgCanvas.height)
    particles.forEach(p=>{
      p.y -= p.v
      if(p.y < -10){ p.y = bgCanvas.height + 10; p.x = Math.random()*bgCanvas.width }
      ctx.globalAlpha = p.a
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2)
      ctx.fill()
    })
    requestAnimationFrame(draw)
  }
  draw()
  // handle resize
  window.addEventListener('resize',()=>{ bgCanvas.width = bgCanvas.offsetWidth; bgCanvas.height = bgCanvas.offsetHeight })
}

// parallax subtle movement based on mouse
function enableParallax(){
  if(!room) return
  room.addEventListener('mousemove',e=>{
    const rect = room.getBoundingClientRect()
    const x = (e.clientX - rect.left)/rect.width - 0.5
    const y = (e.clientY - rect.top)/rect.height - 0.5
    room.style.transform = `translate3d(${x*8}px,${y*6}px,0)`
  })
  room.addEventListener('mouseleave',()=>{room.style.transform = ''})
}

// character waving and smile triggers
const character = document.getElementById('character')
if(character){
  function doWave(){
    character.classList.add('wave','smile')
    setTimeout(()=>character.classList.remove('wave'),900)
    setTimeout(()=>character.classList.remove('smile'),1400)
  }
  // periodic wave every 8s
  setInterval(doWave,8000)
  // wave on hover
  character.addEventListener('mouseenter', ()=>{ doWave() })
}

function renderStars(r){
  let out = ''
  for(let i=1;i<=5;i++){ out += `<span class="star ${i<=r? 'filled':''}">★</span>` }
  return out
}

function openModal(book, index){
  modal.setAttribute('aria-hidden','false')
  modalBook.style.background = book.color
  modalBook.textContent = book.title
  modalMeta.innerHTML = `
    <h3>${escapeHtml(book.title)}</h3>
    <div class="stars">${renderStars(book.rating||0)}</div>
    <p><strong>Author:</strong> ${escapeHtml(book.author||'')}</p>
    <p><strong>Genre:</strong> ${escapeHtml(book.genre||'')}</p>
    ${book.pdfData?`<p><strong>PDF:</strong> <span class="pdf-status">Uploaded file ready</span></p>`:''}
    <div class="review-text">${escapeHtml(book.review||'No review yet.')}</div>
    <p style="margin-top:8px">${book.readAgain? 'Would read again 💖' : 'Not marked to reread'}</p>
  `
  modal.dataset.index = index
}

// modal edit/delete handlers
document.getElementById('modalEdit').addEventListener('click', ()=>{
  const idx = Number(modal.dataset.index)
  if(Number.isFinite(idx)){ openEditForm(idx) }
})
document.getElementById('modalDelete').addEventListener('click', ()=>{
  const idx = Number(modal.dataset.index)
  if(!Number.isFinite(idx)) return
  if(confirm('Delete this book?')){ books.splice(idx,1); saveBooks(); render(); closeModal() }
})

function closeModal(){
  modal.setAttribute('aria-hidden','true')
}

modalClose.addEventListener('click',closeModal)
modal.addEventListener('click',(e)=>{if(e.target===modal)closeModal()})
document.addEventListener('keydown',(e)=>{if(e.key==='Escape')closeModal()})

function shadeColor(c, amt){
  // simple hex shade function
  let col = c.replace('#','')
  if(col.length===3) col=col.split('').map(s=>s+s).join('')
  const num = parseInt(col,16)
  let r = (num>>16)+amt
  let g = ((num>>8)&0x00FF)+amt
  let b = (num&0x0000FF)+amt
  r=Math.max(Math.min(255,r),0)
  g=Math.max(Math.min(255,g),0)
  b=Math.max(Math.min(255,b),0)
  return '#'+(r.toString(16).padStart(2,'0'))+(g.toString(16).padStart(2,'0'))+(b.toString(16).padStart(2,'0'))
}

function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

loadBooks()
loadProfilePhoto()
render()
startParticles()
enableParallax()

// Persistence: save/load
function saveBooks(){ localStorage.setItem('virtual_books', JSON.stringify(books)) }
function dataURLtoBlob(dataURL){
  const parts = dataURL.split(',')
  const mime = parts[0].match(/:(.*?);/)[1]
  const bstr = atob(parts[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while(n--){ u8arr[n] = bstr.charCodeAt(n) }
  return new Blob([u8arr], {type:mime})
}
function loadBooks(){
  try{
    const data = localStorage.getItem('virtual_books')
    if(data) { const parsed = JSON.parse(data); if(Array.isArray(parsed) && parsed.length) { books.splice(0,books.length,...parsed) } }
  }catch(e){console.warn('Could not load books',e)}
}

function loadProfilePhoto(){
  if(!profilePhoto) return
  const photoData = localStorage.getItem('profile_image')
  if(photoData){ profilePhoto.style.backgroundImage = `url(${photoData})`; profilePhoto.classList.add('has-photo') }
}

// drag-drop reorder handling on shelf
shelf.addEventListener('dragover', e=>{
  e.preventDefault(); shelf.classList.add('drag-over')
})
shelf.addEventListener('dragleave', ()=>{ shelf.classList.remove('drag-over') })
shelf.addEventListener('drop', e=>{
  e.preventDefault(); shelf.classList.remove('drag-over')
  const from = Number(e.dataTransfer.getData('text/plain'))
  // find approximate target index by element under pointer
  const nodes = Array.from(shelf.querySelectorAll('.book'))
  let to = nodes.length - 1
  for(let i=0;i<nodes.length;i++){
    const r = nodes[i].getBoundingClientRect()
    if(e.clientX < r.left + r.width/2){ to = i; break }
  }
  if(from===to) return
  const item = books.splice(from,1)[0]
  books.splice(to,0,item)
  saveBooks()
  // animate placement
  render()
  Array.from(shelf.children).forEach(n=>{ n.classList.add('placing'); setTimeout(()=>n.classList.remove('placing'),500) })
})

// Add book UI — open detail/create panel and handle save
addBtn.addEventListener('click', ()=> openDetail(null, true))
addClose.addEventListener('click', ()=> { addModal.setAttribute('aria-hidden','true'); resetAddForm() })
addCancel.addEventListener('click', ()=> { addModal.setAttribute('aria-hidden','true'); resetAddForm() })
if(coverFileInput){
  coverFileInput.addEventListener('change', ()=>{
    const file = coverFileInput.files && coverFileInput.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = ()=>{
      coverDataInput.value = reader.result || ''
      if(coverImagePreview){ coverImagePreview.src = reader.result; coverImagePreview.style.display='block'; document.getElementById('coverPreview').style.background='transparent'; document.querySelector('#coverPreview .cover-preview-text').style.opacity='0' }
    }
    reader.readAsDataURL(file)
  })
}
if(pdfFileInput){
  pdfFileInput.addEventListener('change', ()=>{
    const file = pdfFileInput.files && pdfFileInput.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = ()=>{
      pdfDataInput.value = reader.result || ''
      if(pdfFileName){ pdfFileName.textContent = file.name }
      if(openPdfBtn){ openPdfBtn.disabled = false }
    }
    reader.readAsDataURL(file)
  })
}
if(profileInput){
  profileInput.addEventListener('change', ()=>{
    const file = profileInput.files && profileInput.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = ()=>{
      const dataUrl = reader.result || ''
      localStorage.setItem('profile_image', dataUrl)
      if(profilePhoto){ profilePhoto.style.backgroundImage = `url(${dataUrl})`; profilePhoto.classList.add('has-photo') }
    }
    reader.readAsDataURL(file)
  })
}
if(profilePhoto){
  profilePhoto.addEventListener('click', ()=>{
    if(profileInput){ profileInput.click() }
  })
}
addForm.addEventListener('submit', e=>{
  e.preventDefault(); const fd = new FormData(addForm);
  const editIndex = fd.get('editIndex')
  const title = fd.get('title')||'Untitled';
  const author = fd.get('author')||'';
  const genre = fd.get('genre')||'';
  const rating = Number(fd.get('rating')||0);
  const review = fd.get('review')||'';
  const readAgain = fd.get('readAgain')==='on';
  const color = fd.get('color')||'#ffb86b'
  const coverData = fd.get('coverData')||'';
  const pdfData = fd.get('pdfData')||'';
  const payload = {title,author,genre,rating,review,readAgain,color,coverData,pdfData}
  if(editIndex){ const idx = Number(editIndex); if(Number.isFinite(idx)){ books[idx]=payload } }
  else { books.unshift(payload) }
  saveBooks(); render(); addModal.setAttribute('aria-hidden','true'); resetAddForm();
})

clearBtn.addEventListener('click', ()=>{
  if(confirm('Clear all books from storage?')){ books.length=0; saveBooks(); render() }
})

// detail panel actions
const detailEditBtn = document.getElementById('detailEdit')
const detailDeleteBtn = document.getElementById('detailDelete')
const exportBtn = document.getElementById('exportBtn')
const openPdfBtn = document.getElementById('openPdfBtn')
if(detailEditBtn){
  detailEditBtn.addEventListener('click', ()=>{
    // make form editable
    addForm.classList.remove('readonly')
    document.getElementById('formTitle').textContent = 'Edit Book'
  })
}
if(detailDeleteBtn){
  detailDeleteBtn.addEventListener('click', ()=>{
    const idx = Number(addForm.querySelector('[name="editIndex"]').value)
    if(!Number.isFinite(idx)) return alert('No book selected')
    if(confirm('Delete this book?')){ books.splice(idx,1); saveBooks(); render(); addModal.setAttribute('aria-hidden','true'); resetAddForm() }
  })
}
if(exportBtn){
  exportBtn.addEventListener('click', ()=>{
    const fd = new FormData(addForm)
    const data = Object.fromEntries(fd.entries())
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = (data.title||'book') + '.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
  })
}
if(openPdfBtn){
  openPdfBtn.addEventListener('click', ()=>{
    const pdfData = addForm.querySelector('[name="pdfData"]').value
    if(pdfData){
      const blob = dataURLtoBlob(pdfData)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener')
      setTimeout(()=>URL.revokeObjectURL(url), 10000)
    } else { alert('No PDF uploaded for this book.') }
  })
}

// helper: reset add/edit form
function resetAddForm(){
  addForm.reset(); const idx = addForm.querySelector('[name="editIndex"]'); if(idx) idx.value = '';
  if(pdfDataInput) pdfDataInput.value = ''
  if(pdfFileInput) pdfFileInput.value = ''
  if(pdfFileName) pdfFileName.textContent = ''
  document.getElementById('formTitle').textContent = 'Add a Book'
  const preview = document.getElementById('coverPreview');
  const img = document.getElementById('coverImagePreview')
  if(preview){ preview.style.background='transparent'; preview.querySelector('.cover-preview-text').textContent='BOOK'; preview.querySelector('.cover-preview-text').style.opacity='1' }
  if(img){ img.src=''; img.style.display='none' }
  if(openPdfBtn){ openPdfBtn.disabled = true }
  const small = document.getElementById('coverSmallInfo'); if(small) small.textContent = ''
  addForm.classList.remove('readonly')
}

// open detail panel for view (index) or create (index=null)
function openDetail(index, creating=false){
  resetAddForm()
  const form = addForm
  if(index===null){
    // new book
    form.classList.remove('readonly')
    form.querySelector('[name="editIndex"]').value = ''
    form.querySelector('[name="coverData"]').value = ''
    form.querySelector('[name="pdfData"]').value = ''
    if(pdfFileInput) pdfFileInput.value = ''
    if(pdfFileName){ pdfFileName.textContent = '' }
    if(openPdfBtn){ openPdfBtn.disabled = true }
    document.getElementById('formTitle').textContent = 'Add a Book'
    const preview = document.getElementById('coverPreview')
    const img = document.getElementById('coverImagePreview')
    if(preview){ preview.style.background='transparent'; preview.querySelector('.cover-preview-text').textContent='NEW'; preview.querySelector('.cover-preview-text').style.opacity='1' }
    if(img){ img.src=''; img.style.display='none' }
    document.getElementById('coverSmallInfo').textContent = ''
    addModal.setAttribute('aria-hidden','false')
    return
  }
  const book = books[index]
  if(!book) return
  // populate
  form.querySelector('[name="title"]').value = book.title||''
  form.querySelector('[name="author"]').value = book.author||''
  form.querySelector('[name="genre"]').value = book.genre||''
  form.querySelector('[name="rating"]').value = book.rating||0
  form.querySelector('[name="review"]').value = book.review||''
  form.querySelector('[name="readAgain"]').checked = !!book.readAgain
  form.querySelector('[name="color"]').value = book.color||'#ffb6c1'
  form.querySelector('[name="editIndex"]').value = String(index)
  form.querySelector('[name="coverData"]').value = book.coverData||''
  form.querySelector('[name="pdfData"]').value = book.pdfData||''
  if(pdfFileName){ pdfFileName.textContent = book.pdfData? 'Uploaded PDF' : '' }
  if(openPdfBtn){ openPdfBtn.disabled = !book.pdfData }
  // cover preview
  const preview = document.getElementById('coverPreview')
  const img = document.getElementById('coverImagePreview')
  if(book.coverData){ img.src = book.coverData; img.style.display = 'block'; preview.style.background = 'transparent'; preview.querySelector('.cover-preview-text').style.opacity = '0'; }
  else { img.src=''; img.style.display='none'; preview.style.background = book.color; preview.querySelector('.cover-preview-text').textContent = book.title; preview.querySelector('.cover-preview-text').style.opacity = '1'; }
  document.getElementById('coverSmallInfo').textContent = `${book.title} — ${book.author||''}`
  // view mode: readonly
  form.classList.add('readonly')
  document.getElementById('formTitle').textContent = 'View Book'
  addModal.setAttribute('aria-hidden','false')
}

// attach click handlers after render
function attachBookClicks(){
  document.querySelectorAll('.book').forEach((b)=>{
    b.onclick = ()=>{ const idx = Number(b.dataset.index); openDetail(idx) }
  })
}

// override render to reattach clicks
const oldRender = render
render = function(){ oldRender(); attachBookClicks() }

// (loaded before initial render)