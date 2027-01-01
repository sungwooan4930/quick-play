import {$,el,show,listen,buttons,copy,localGet,localPut} from './ui.js'
import {seoulDay} from './core.js'
import {lengths,createStroll,clue,distance,nextStep,sumFor} from './stroll-core.js'

const day=seoulDay()
const stored=localGet('stroll-daily')
const done=new Set(stored?.day===day&&Array.isArray(stored.done)?stored.done.filter(i=>lengths[i]):[])
const label=i=>`${1+Math.floor(i/4)}행 ${i%4+1}열`
const arrows={1:'→','-1':'←',4:'↓','-4':'↑'}
const steps={ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4}
const intro='출발 칸에서 한 칸씩 이동해 마지막에 깃발을 밟으세요.'
let level=0,practice=0,serial=0,puzzle,path,hints,won,mark
const cells=Array.from({length:16},(_,i)=>{
  const b=el('button','walk-cell')
  b.type='button'
  b.addEventListener('click',()=>move(i))
  return b
})
$('walk-board').replaceChildren(...cells)
const levels=[...$('walk-levels').querySelectorAll('button')]

function start(){
  puzzle=createStroll(day,level,practice)
  path=[puzzle.start]
  won=false
  hints=0
  mark=-1
  draw(intro)
}
function draw(message){
  const {start,end,board,goal,length}=puzzle
  const total=sumFor(board,path),current=path.at(-1)
  show('walk-title',practice?'연습 산책':`${+day.slice(5,7)}월 ${+day.slice(8,10)}일 산책`)
  $('daily').setAttribute('aria-pressed',String(!practice))
  $('practice').setAttribute('aria-pressed',String(!!practice))
  levels.forEach((button,i)=>{
    const check=!practice&&done.has(i)
    button.textContent=lengths[i]+'칸'+(check?' ✓':'')
    button.setAttribute('aria-label',lengths[i]+'칸'+(check?' 완료':''))
    button.setAttribute('aria-pressed',String(level===i))
  })
  for(const [i,b] of cells.entries()){
    const index=path.indexOf(i),entered=index>=0,active=i===current
    const available=!won&&!entered&&distance(i,current)===1&&(i!==end||path.length===length-1)
    const word=i===start?'출발':i===end?'깃발':''
    b.className='walk-cell'+(entered?' visited':'')+(active?' here':'')+(i===end?' flag':'')+(available?' nearby':'')+(i===mark?' marked':'')
    b.setAttribute('aria-current',String(active))
    const state=[word,label(i),'숫자 '+board[i],entered?(index+1)+'번째':'',active?'현재 칸':'',i===mark?'힌트':''].filter(Boolean)
    b.setAttribute('aria-label',state.join(' · '))
    b.replaceChildren(el('span','walk-digit',String(board[i])))
    if(word)b.append(el('span','walk-tag',word))
    if(entered&&!active){
      const delta=path[index+1]-i
      b.append(el('span','walk-direction step-'+delta,arrows[delta]))
    }
    if(i===mark)b.append(el('span','walk-mark','★'))
  }
  show('walk-total',total+' / '+goal)
  show('walk-steps',path.length+' / '+length)
  show('walk-feedback',message)
  $('walk-total').setAttribute('aria-label','현재 합계 '+total+', 목표 '+goal)
  show('walk-info',`힌트 ${hints}회 · 오늘 ${done.size}/3 완료`)
  $('walk-tools').hidden=won
  $('walk-end').hidden=!won
  $('undo').disabled=path.length===1
  $('reset').disabled=path.length===1&&mark===-1
  $('advance').textContent=practice||done.size===3?'새 연습 문제':'다음 문제'
  $('another').hidden=won
}
function undo(){
  if(won||path.length<=1)return
  path.pop()
  mark=-1
  draw(remaining())
}
function remaining(){
  const left=puzzle.length-path.length,rest=puzzle.goal-sumFor(puzzle.board,path)
  return `깃발까지 ${left}칸 · 더 필요한 합계 ${rest}`
}
function move(next){
  if(won)return
  if(next===path.at(-2)){undo();return}
  const code=nextStep(puzzle,path,next)
  const messages={
    far:'현재 칸에서 상하좌우로 한 칸씩 움직여요.',
    repeat:'지나온 칸은 다시 밟을 수 없어요. 직전 칸을 눌러 돌아갈 수 있어요.',
    short:'그쪽으로 가면 남은 칸 수로 깃발까지 닿지 못해요.',
    early:'깃발은 마지막에 밟아야 해요.',
    over:'깃발의 수까지 더하면 합계가 너무 커요. 다른 길을 찾아보세요.',
    under:'남은 칸을 모두 9로 채워도 목표보다 작아요. 다른 길을 찾아보세요.',
    wrong:'깃발을 더한 합계가 목표와 달라요. 한 칸 뒤로 가 보세요.'
  }
  if(messages[code]){show('walk-feedback',messages[code]);return}
  path.push(next)
  mark=-1
  if(code!=='win')return draw(remaining())
  won=true
  if(!practice){
    done.add(level)
    localPut('stroll-daily',{day,done:[...done]})
  }
  draw(`도착! ${path.map(i=>puzzle.board[i]).join(' + ')} = ${puzzle.goal}`)
}
listen('walk-board',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||won)return
  if(e.key==='Backspace'){e.preventDefault();undo()}
  else if(Object.hasOwn(steps,e.key)){
    e.preventDefault()
    const next=path.at(-1)+steps[e.key]
    if(cells[next]&&distance(path.at(-1),next)===1)move(next)
  }else return
  cells[path.at(-1)].focus({preventScroll:true})
},'keydown')
buttons('walk-levels',v=>{if(level!==+v){level=+v;start()}})
listen('daily',()=>{if(practice){practice=0;start()}})
function nextPractice(){practice=++serial;start()}
listen('practice',()=>{if(!practice)nextPractice()})
listen('another',nextPractice)
listen('reset',()=>{path=[puzzle.start];mark=-1;draw(intro)})
listen('undo',undo)
listen('hint',()=>{
  const {back,cell}=clue(puzzle,path)
  hints++
  mark=back?path[path.length-back-1]:cell
  draw(back?`${back}칸 뒤로 가세요. 별표가 있는 ${label(mark)}에서 다시 길을 찾아봐요.`:`다음은 별표가 있는 ${label(mark)}, 숫자 ${puzzle.board[mark]}입니다.`)
})
listen('advance',()=>{
  if(practice||done.size===3)nextPractice()
  else {level=lengths.findIndex((_,i)=>!done.has(i));start()}
  cells[puzzle.start].focus()
})
listen('copy',()=>copy(`한칸 숫자 산책 · ${practice?'연습':day} · ${puzzle.length}칸 완주! 힌트 ${hints}회\n${document.querySelector('link[rel="canonical"]').href}`))
start()
