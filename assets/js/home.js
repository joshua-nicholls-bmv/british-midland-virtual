(async () => {
  const root = document.querySelector('.bhnews')
  const get = s => root.querySelector(s)
  const data = await fetch('/assets/data/news.json', {cache:'no-cache'}).then(r => r.json())
  const stories = data.filter(s => !s.hidden && s.title && s.id).slice(0,4)
  if (!stories.length) return
  const controls = get('.bhcontrols')
  const [previous,play,next] = controls.querySelectorAll('button')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = motion.matches, index = 0, timer, hover = false
  function schedule() {
    clearTimeout(timer)
    play.textContent = paused ? '▶' : 'Ⅱ'
    play.setAttribute('aria-label', paused ? 'Play stories' : 'Pause rotation')
    if (!paused && !hover && !document.hidden && stories.length > 1)
      timer = setTimeout(() => show(index+1), 8500)
  }
  function picture(img,s) {
    img.onerror = () => { img.onerror = null; img.src = '/assets/images/home/hero-3.jpg' }
    img.src = /^\/assets\/images\//.test(s.image) ? s.image : '/assets/images/home/hero-3.jpg'
  }
  const buttons = stories.map((s,i) => {
    const b = document.createElement('button')
    const img = new Image()
    img.alt = ''
    picture(img,s)
    const title = document.createElement('span')
    const tag = document.createElement('small')
    tag.textContent = s.category || 'News'
    title.append(tag,s.title)
    b.append(img,title)
    b.onclick = () => show(i,true)
    get('.bhlist').append(b)
    return b
  })
  function show(n, manual=false) {
    if (manual) paused = true
    index = (n+stories.length)%stories.length
    const s = stories[index]
    const a = get('.bhstage a')
    a.href = '/article/?id='+encodeURIComponent(s.id)
    picture(a.querySelector('img'),s)
    a.querySelector('span').textContent = s.category || 'News'
    a.querySelector('h3').textContent = s.title
    if (!motion.matches && a.animate) a.animate([{opacity:.55},{opacity:1}],{duration:400})
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    get('output').textContent = (index+1)+' / '+stories.length
    schedule()
  }
  previous.onclick = () => show(index-1,true)
  next.onclick = () => show(index+1,true)
  play.onclick = () => {paused = !paused; hover = false; schedule()}
  root.onmouseenter = () => {hover = true; schedule()}
  root.onmouseleave = () => {hover = false; schedule()}
  root.onfocusin = e => {if (e.target.matches(':focus-visible') && e.target !== play) {paused=true; schedule()}}
  document.addEventListener('visibilitychange',schedule)
  motion.addListener(() => {paused = motion.matches; schedule()})
  controls.hidden = stories.length < 2
  show(0)
})().catch(() => console.warn('Showing the homepage lead story.'))
