import { ChessSession, opening as line, legalMoves } from '@pawnword/chess'
import { ChessBoard } from '@pawnword/web'
import { panel } from './complexity.mjs'

const icons={
 lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>',
 key:'<circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9M16 7l3 3m-1-5 3 3"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 undo:'<path d="M9 4 3 10l6 6M4 10h11a6 6 0 0 1 0 12"/>',
 redo:'<path d="m15 4 6 6-6 6m5-6H9a6 6 0 0 0 0 12"/>',
 clear:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 enter:'<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h12m-5-5 5 5-5 5"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 hide:'<path d="m3 3 18 18M5 8l-3 4q6 9 14 6M9 5q7-2 13 7l-3 4"/>',
 grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
}
const icon=id=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+icons[id]+'</svg>'
function mount(root, signal) {
  const $=selector=>root.querySelector(selector)
  const view=new ChessBoard($('.board'))
  const cell=s=>view.cell(s)
  const stats=root.host.hasAttribute('show-complexity') ? panel(root,signal) : ()=>{}
  function title(text) {
    if(document.querySelector('pawnword-login')===root.host) document.title=text+' · Pawnword'
  }
  for(const k of ['undo','redo','clear'])$('#'+k).insertAdjacentHTML('afterbegin',icon(k))
  $('#fieldicon').innerHTML=icon('lock')
  const query=matchMedia('(max-width:800px)')
  function layout(){ $(query.matches?'#mobileSlot':'#desktopSlot').append($('#form')) }
  query.addEventListener('change',layout,{signal});layout()
  let game=new ChessSession('custom','open')
  let sel='',cursor='e2',promo=null,reveal=false,guide=false,drag=null,flash='',tone='',loggedIn=false
  let mode='visible', initial=game.position
  const quiet=[]
  const modes=root.querySelectorAll('#views button')
  for(const button of modes){
    const next=button.dataset.view
    button.insertAdjacentHTML('afterbegin',icon({visible:'eye',blindfold:'hide',empty:'grid'}[next]))
    button.onclick=()=>{
      if(promo||loggedIn||game.phase!=='repeat'||mode===next)return
      stop()
      if(mode==='empty'||next==='empty')resetBoard()
      mode=next
      sel='';cursor='e2';reveal=false
      showText('')
    }
  }
  const encode=m=>m.from+m.to+(m.promotion||'')
  function resetBoard(){
    stop()
    quiet.length=0
    game.reset()
    sel='';promo=null;cursor='e2';reveal=false;flash='';tone=''
  }
  function stage(message=''){
    resetBoard();guide=false;loggedIn=false
    const saved=game.phase==='repeat'
    mode=saved?'blindfold':'visible'
    initial=game.position
    $('main').hidden=false;$('#success').hidden=true;$('#resetBox').hidden=true
    $('#step').innerHTML=saved?icon('lock')+' Log in':icon('key')+' Set up your login'
    $('#title').innerHTML=saved?'Please enter<br> your <em>Pawnword</em>':'Create your<br> <em>Pawnword</em>'
    title($('#title').textContent)
    $('#intro').textContent=saved?'Repeat your saved moves in order. Play both sides.':'Your moves are your password. Play both sides, save your moves, then log in.'
    $('#submit').innerHTML=saved?'Log in '+icon('enter'):'Save Pawnword '+icon('arrow')
    flash=message;tone=message?'good':''
    render()
    if(message)$('#title').focus({preventScroll:true})
  }
  function showText(s,t=''){flash=s;tone=t;render()}
  function render(){
    const saved=game.phase==='repeat', pos=game.position, moves=game.moves
    const n=game.count, full=saved&&game.canConfirm
    stats(saved ? null : guide ? 'guided' : n)
    const empty=mode==='empty', masked=mode!=='visible'
    root.host.dataset.view=mode
    $('#views').hidden=$('#viewInfo').hidden=!saved
    for(const button of modes){
      button.setAttribute('aria-pressed',String(mode===button.dataset.view))
      button.disabled=!!promo
    }
    $('#viewInfo').textContent=saved?(
      (empty?'Leaving Empty board clears this attempt. ':
        (masked?'Pieces stay in place. ':'Positions and highlights are visible. ')+'Switching to Empty board clears this attempt. ')+
      'Others may see your pointer or finger. Masking does not change entropy.'):''
    $('.board').classList.toggle('masked',masked)
    $('#quietTip').hidden=!empty
    $('.fieldtop').hidden=$('.field').hidden=$('#undo').hidden=$('#redo').hidden=empty
    const hint=guide?line[n]:''
    const last=moves[n-1]
    $('#submit').disabled=(!empty&&!game.canConfirm)||!!promo
    $('#undo').disabled=!n||!!promo
    $('#redo').disabled=!game.canRedo||!!promo
    $('#clear').disabled=(!masked&&!n&&!sel&&!game.canRedo)||!!promo
    const total=saved?game.length:(guide?line.length:null)
    $('#count').textContent=empty?'':n+(total?' / '+total:'')+((total??n)===1?' move':' moves')
    $('#entry').textContent=empty?'':!n?(saved?'Enter your moves on the board':'Play a move to begin'):reveal?moves.map(encode).join('  '):'●'.repeat(n)
    $('#entry').className=!empty&&n?('filled'+(reveal?' reveal':'')):''
    $('#entry').scrollLeft=$('#entry').scrollWidth
    $('#show').hidden=masked
    $('#show').classList.toggle('text',saved)
    if(saved)$('#show').textContent=reveal?'Hide':'Show'
    else $('#show').innerHTML=icon(reveal?'hide':'eye')
    $('#show').disabled=!n
    $('#show').setAttribute('aria-label',reveal?'Hide moves':'Show moves')
    $('#show').title=reveal?'Hide moves':'Show moves'
    $('#more').textContent=saved?'Forgot your Pawnword?':guide?'Use my own moves':n?'':'Guide me through an example'
    $('#more').hidden=!saved&&!guide&&n>0
    $('#promo').hidden=!promo
    if(masked){
      $('#turn').className=''
      $('#turn').textContent=empty?'White starts at the bottom':'Blindfold mode'
      $('#tip').textContent=empty?'Two taps per move':'Tap from, then to'
      $('#note').textContent=flash||(empty?'':'Enter your moves from memory.')
      $('#note').className=tone
      view.render(empty?{...initial,board:{}}:initial,{
        selected:'',cursor,disabled:!!promo||(!empty&&full)
      })
      return
    }
    $('#turn').textContent=full||guide&&!hint?'Sequence entered':pos.blocked?'No legal moves':pos.turn+' to move'+(pos.check?' · Check':'')
    $('#turn').className=pos.turn==='Black'?'black':''
    $('#tip').textContent=full?'Ready to log in':hint?'Play '+hint.slice(0,2)+' → '+hint.slice(2):sel?'Choose a highlighted square':guide?'Ready to save':'Tap or drag a piece'
    const guidance=hint==='g1f3'?'In Nf3, N means knight. K is reserved for king.':'Follow the gold squares for a six-move example.'
    const message=flash||(hint?guidance:full?'All moves entered. Select Log in.':pos.blocked&&saved?'No legal moves. Undo or clear the board.':saved?'Each move counts, for White and Black.':n?'Save now or keep playing.':'Choose any number of moves.')
    $('#note').textContent=message;$('#note').className=tone
    view.render(pos,{selected:sel,cursor,last,hint,destinations:true,disabled:full||!!promo||(guide&&!hint)})
  }
  function choose(s,key=false){
    if(loggedIn||cell(s).disabled)return
    if(mode==='empty'){
      // One extra square marks overflow. No UI updates or chess operations before Log in.
      if(quiet.length<=2*game.length)quiet.push(s)
      return
    }
    if(mode==='blindfold'){
      if(!sel){sel=s;return}
      const from=sel
      sel=''
      if(promotes(from,s)){
        promo={from,to:s};render();$('[data-piece]').focus();return
      }
      play({from,to:s})
      if(key&&game.canConfirm)$('#submit').focus({preventScroll:true})
      return
    }
    const p=game.position, v=p.board[s], mine=v&&(v===v.toUpperCase())===(p.turn==='White')
    cursor=s
    if(sel===s){sel='';showText('')}
    else if(mine){sel=s;showText('')}
    else if(!sel)showText('Select a '+p.turn.toLowerCase()+' piece first.','error')
    else{
      const m={from:sel,to:s}
      if(cell(s).classList.contains('legal')&&promotes(sel,s)){
        promo=m;render();$('[data-piece]').focus();return
      }
      play(m)
    }
    if(key)(cell(cursor).disabled?$('#submit'):cell(cursor)).focus({preventScroll:true})
  }
  function promotes(from,to){
    return legalMoves(game.position,from).some(move=>move.to===to&&move.promotion)
  }
  function play(m){
    if(guide&&encode(m)!==line[game.count]){
      sel='';return showText('Follow the two gold squares.','error')
    }
    if(!game.play(m))return showText(mode==='blindfold'?'Invalid move. Try again.':'That move is not legal. Try another square.','error')
    sel='';promo=null;showText('')
  }
  function submit(){
    if($('#submit').disabled||loggedIn)return
    if(game.phase==='create'){
      if(game.confirm())stage('Pawnword saved for this tab.')
      return
    }
    if(mode==='empty')return evaluateQuiet()
    finish()
  }
  function retry(){
    resetBoard()
    if(mode==='visible')mode='blindfold'
    showText('Incorrect Pawnword. Try again.','error')
    $('#title').focus({preventScroll:true})
  }
  function evaluateQuiet(promotion){
    if(quiet.length!==game.length*2)return retry()
    promo=null
    while(game.count<game.length){
      const i=game.count*2, from=quiet[i], to=quiet[i+1]
      if(!promotion&&promotes(from,to)){
        promo={from,to}
        render()
        $('[data-piece]').focus()
        return
      }
      if(!game.play({from,to,promotion}))return retry()
      promotion=undefined
    }
    finish()
  }
  function finish(){
    if(!game.checkAttempt())return retry()
    loggedIn=true
    resetBoard()
    render()
    $('#resetBox').hidden=true
    $('main').hidden=true;$('#success').hidden=false;title('Logged in')
    $('#success h2').focus()
  }
  $('#submit').onclick=submit
  $('#logout').onclick=()=>stage('Logged out. Your Pawnword is still saved.')
  $('#more').onclick=()=>{
    if(game.phase==='repeat'){$('#resetBox').hidden=false;$('#keep').focus();return}
    guide=!guide
    game.end()
    game=new ChessSession('custom',guide?line.length:'open')
    resetBoard();render();cell(cursor).focus({preventScroll:true})
  }
  $('#keep').onclick=()=>{$('#resetBox').hidden=true;$('#more').focus()}
  $('#forget').onclick=()=>{game.end();game=new ChessSession('custom','open');stage('Your previous Pawnword has been cleared.')}
  $('#show').onclick=()=>{reveal=!reveal;render()}
  $('#clear').onclick=()=>{resetBoard();render()}
  $('#undo').onclick=()=>{game.undo();sel='';showText('')}
  $('#redo').onclick=()=>{game.redo();sel='';showText('')}
  $('#cancel').onclick=()=>{
    if(mode==='empty'){resetBoard();render();$('#submit').focus({preventScroll:true});return}
    promo=null;sel='';showText('');cell(cursor).focus({preventScroll:true})}
  root.querySelectorAll('[data-piece]').forEach(b=>b.onclick=()=>{
    if(!promo)return
    if(mode==='empty')return evaluateQuiet(b.dataset.piece)
    play({...promo,promotion:b.dataset.piece})
    const target=cell(cursor).disabled?$('#submit'):cell(cursor)
    target.focus({preventScroll:true})
  })
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!$('#resetBox').hidden){$('#keep').click();return}
      if(promo){$('#cancel').click();return}
      if(sel){sel='';showText('')}
    }
    const s=e.target.dataset.square
    if(!s)return
    cursor=view.navigate(s,e)
  },{signal})
  const board=$('.board')
  board.addEventListener('click',e=>{const s=e.target.closest('button')?.dataset.square;if(s&&e.detail===0)choose(s,true)},{signal})
  board.addEventListener('pointerdown',e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled||e.button!==0||!e.isPrimary||drag)return
    e.preventDefault()
    if(mode!=='visible'){
      if(root.activeElement?.dataset.square)root.activeElement.blur()
      drag={id:e.pointerId,s:b.dataset.square}
      board.setPointerCapture(e.pointerId)
      return
    }
    const s=b.dataset.square,v=game.position.board[s]
    drag={id:e.pointerId,s,x:e.clientX,y:e.clientY,v,allowed:v&&(v===v.toUpperCase())===(game.position.turn==='White')}
    board.setPointerCapture(e.pointerId)
  },{signal})
  const at=e=>root.elementFromPoint(e.clientX,e.clientY)?.closest('[data-square]')
  board.addEventListener('pointermove',e=>{
    if(!drag?.allowed||drag.id!==e.pointerId)return
    if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
      sel=drag.s;showText('')
      drag.ghost=document.createElement('div');drag.ghost.id='ghost';drag.ghost.append(cell(sel).querySelector('svg').cloneNode(true))
      drag.ghost.style.width=cell(sel).clientWidth+'px';root.append(drag.ghost);cell(sel).classList.add('dragging')
    }
    if(drag.ghost){
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
      $('.over')?.classList.remove('over');at(e)?.classList.add('over')
    }
  },{signal})
  function stop(){if(!drag)return;drag.ghost?.remove();cell(drag.s).classList.remove('dragging');$('.over')?.classList.remove('over');drag=null}
  board.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const t=at(e)?.dataset.square,d=drag;stop()
   if(mode!=='visible'){if(t===d.s)choose(t);return}
   if(t&&t!==d.s&&d.allowed){sel=d.s;render();choose(t)}
   else if(t===d.s&&!d.ghost)choose(t)
  },{signal})
  board.addEventListener('lostpointercapture',stop,{signal})
  board.addEventListener('pointercancel',stop,{signal})
  stage()
  return ()=>{
    stop()
    stats(null)
    resetBoard()
    game.end()
    for(const button of root.querySelectorAll('button'))button.onclick=null
  }
}

customElements.define('pawnword-login', class extends HTMLElement {
  #root=this.attachShadow({mode:'open'})
  #controller
  #dispose

  connectedCallback(){
    this.#controller=new AbortController()
    this.#root.replaceChildren(document.querySelector('#login').content.cloneNode(true))
    this.#dispose=mount(this.#root,this.#controller.signal)
  }

  disconnectedCallback(){
    this.#controller.abort()
    this.#dispose()
    this.#dispose=undefined
    this.#root.replaceChildren()
  }
})
