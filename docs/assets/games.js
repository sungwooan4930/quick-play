import {$,el,show,listen,copy,stat,localGet,localPut,notify} from './ui.js'
import {median,format,puzzle,solve,toggle,seoulDay,shuffled,rng} from './core.js'
const tool=document.body.dataset.tool
const bestKey='best:'+tool
function best(score,unit,lower=false){
  let record=Number(localGet(bestKey))||0
  if(score&&(!record||(lower?score<record:score>record))){
    if(localPut(bestKey,score))record=score
  }
  show('side',record?'최고 '+record+unit:'첫 도전')
}
function share(msg){
  $('copy').hidden=false
  $('copy').onclick=()=>copy(msg+'\n'+location.origin+location.pathname)
}
function grid(n,callback){
  const tiles=[]
  $('board').style.setProperty('--n',n)
  for(let i=0;i<n*n;i++){
    const b=el('button','tile')
    b.ariaLabel=(Math.floor(i/n)+1)+'행 '+(i%n+1)+'열'
    b.onclick=()=>callback(i,b)
    b.onkeydown=e=>{
      const delta={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key]
      if(delta){e.preventDefault();tiles[i+delta]?.focus()}
    }
    tiles.push(b)
  }
  $('board').replaceChildren(...tiles)
  return tiles
}
function color(){
  let timer,points=0,end,answer,tiles=[],miss=0
  best(0,'점')
  function paint(active){
    const n=Math.min(6,3+Math.floor(points/5))
    if(n*n!==tiles.length)tiles=grid(n,pick)
    const hue=active?Math.floor(Math.random()*360):12
    const delta=Math.max(4,19-points*.75)*(Math.random()<.5?1:-1)
    answer=active?Math.floor(Math.random()*tiles.length):5
    for(const [i,b] of tiles.entries()){
      b.disabled=!active;b.classList.remove('miss','reveal')
      b.style.backgroundColor='hsl('+hue+' 76% '+(57+(i===answer?delta:0))+'%)'
    }
  }
  function tick(){
    const remaining=Math.max(0,Math.ceil((end-performance.now())/1000))
    show('score',points+'점 · '+remaining+'초')
    if(remaining>0)return true
    clearInterval(timer);timer=null
    best(points,'점');show('message','시간 종료! 정답 '+points+'개, 오답 '+miss+'개. 마지막 정답에 테두리를 표시했어요.')
    for(const b of tiles)b.disabled=true
    tiles[answer].classList.add('reveal')
    $('start').hidden=false;show('start','다시 도전');share('30초 다른 색 찾기에서 '+points+'점!');return false
  }
  function pick(i,b){
    if(!timer||!tick())return
    if(i===answer){
      points++;paint(true)
      show('message','정답! 다음 색을 찾아보세요.')
    }else{
      miss++;end-=1000;b.classList.add('miss');show('message','오답으로 1초가 줄었어요.')
    }
    tick()
  }
  listen('start',()=>{
    $('copy').hidden=$('start').hidden=true
    points=miss=0;paint(true)
    end=performance.now()+30000;timer=setInterval(tick,100);tick()
    show('message','혼자 다른 색을 누르세요.')
  })
  paint(false)
}
function lights(){
  const day=seoulDay()
  let seed=day,board,moves=[],hints=0,round=0
  const tiles=grid(5,i=>{
    if(!board.some(Boolean))return
    moves.push(i);board=toggle(board,i);draw()
  })
  function draw(){
    const done=!board.some(Boolean)
    for(const [i,b] of tiles.entries()){
      b.className='tile bulb'+(board[i]?' lit':'')
      b.textContent=board[i]?'●':''
      b.setAttribute('aria-pressed',String(board[i]))
      b.ariaLabel=(Math.floor(i/5)+1)+'행 '+(i%5+1)+'열 '+(board[i]?'켜짐':'꺼짐')
    }
    show('score',moves.length+'회 · 힌트 '+hints)
    const completed=localGet('lights-daily')
    show('side',round?'연습 '+round:day+(completed?.day===day?' · 완료':''))
    $('undo').disabled=!moves.length||done
    $('hint').disabled=done;$('copy').hidden=!done
    if(done){
      const shortest=solve(puzzle(seed)).length
      const msg=(round?'연습 문제':'오늘의 '+day+' 퍼즐')+' 성공! '+moves.length+'회, 힌트 '+hints+'개'
      show('message',msg+' · 최단 해법 '+shortest+'회')
      if(!round){localPut('lights-daily',{day});show('side',day+' · 완료')}
      share(msg)
    }else show('message','켜진 불 '+board.filter(Boolean).length+'개 · 누른 칸과 상하좌우가 바뀝니다.')
  }
  function reset(){moves=[];hints=0;board=puzzle(seed);draw()}
  listen('reset',reset)
  listen('hint',()=>{
    const solution=solve(board)
    if(!solution?.length)return
    hints++;draw()
    const index=solution[0];tiles[index].classList.add('reveal')
    show('message',(Math.floor(index/5)+1)+'행 '+(index%5+1)+'열을 눌러보세요. 지금부터 최소 '+solution.length+'회 남았어요.')
  })
  listen('undo',()=>{if(moves.length){board=toggle(board,moves.pop());draw()}})
  listen('next',()=>{
    if(moves.length&&board.some(Boolean)&&!confirm('현재 문제를 떠나 새 문제를 풀까요?'))return
    round++;seed=String(Math.floor(Math.random()*2000000000)+1);reset()
    if(!$('daily')){
      const daily=el('button','secondary','오늘의 문제');daily.id='daily'
      daily.onclick=()=>{seed=day;round=0;reset();daily.remove()}
      $('next').after(daily)
    }
  })
  reset()
}
function memory(){
  let pattern=[],pos=0,busy=true,run=0
  const tiles=grid(3,pick)
  const delay=n=>new Promise(r=>setTimeout(r,n))
  function enable(ok){busy=!ok;tiles.forEach(t=>t.disabled=!ok)}
  function stop(msg){
    run++;enable(false)
    tiles.forEach(t=>t.classList.remove('flash'))
    $('start').hidden=false;show('start','다시 도전')
    const solved=Math.max(0,pattern.length-2)
    best(solved,'단계');show('score',solved+'단계 통과');show('message',msg)
    share('반짝 순서 기억하기 '+solved+'단계 통과!')
  }
  async function play(){
    const id=++run
    enable(false);pos=0
    pattern.push(Math.floor(Math.random()*9))
    show('score',(pattern.length-1)+'단계 · '+pattern.length+'칸')
    show('message','순서를 기억하세요.')
    await delay(600)
    for(const i of pattern){
      if(run!==id)return
      tiles[i].classList.add('flash');await delay(430)
      if(run!==id)return
      tiles[i].classList.remove('flash');await delay(210)
    }
    if(run===id){enable(true);show('message','이제 본 순서대로 누르세요.')}
  }
  function pick(i,b){
    if(busy)return
    if(i!==pattern[pos]){
      const t=pattern[pos]
      stop('아쉬워요! 다음은 '+(Math.floor(t/3)+1)+'행 '+(t%3+1)+'열이었어요.')
      tiles[t].classList.add('reveal');return
    }
    b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),160)
    pos++
    if(pos===pattern.length)play()
    else show('message',pos+' / '+pattern.length+'개 성공')
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('start').hidden)stop('화면을 벗어나 이번 도전을 마쳤어요.')})
  listen('start',()=>{$('copy').hidden=$('start').hidden=true;tiles.forEach(t=>t.classList.remove('reveal'));pattern=[Math.floor(Math.random()*9)];play()})
  best(0,'단계');enable(false)
}
function reflex(){
  const target=$('signal')
  let scores=[],timer,at,state='idle'
  best(0,' ms',true)
  function wait(){
    state='wait';target.disabled=false;target.className='signal waiting'
    show('signal','아직…');show('message','초록색과 ‘지금!’ 문구를 기다리세요.')
    timer=setTimeout(()=>{
      state='ready';target.className='signal ready';show('signal','지금!')
      at=performance.now()
    },1500+Math.random()*3300)
  }
  function press(){
    const now=performance.now()
    if(state==='idle'||state==='pause')return
    clearTimeout(timer);target.className='signal'
    if(state==='wait'){
      state='pause';show('signal','너무 빨랐어요');show('message','기록에 포함하지 않습니다. 다음 신호를 기다리세요.')
      timer=setTimeout(wait,1200);return
    }
    const ms=Math.round(now-at)
    scores.push(ms);state='pause'
    show('signal',ms+' ms');show('score',scores.length+' / 5회')
    $('times').append(el('span','badge',ms+' ms'))
    if(scores.length<5){show('message','다음 신호를 준비합니다.');timer=setTimeout(wait,1050);return}
    const mid=median(scores)
    show('message','가장 빠른 기록 '+Math.min(...scores)+' ms · 다섯 번의 중앙값으로 비교하세요.')
    show('score','중앙값 '+mid+' ms');best(mid,' ms',true)
    state='idle';target.disabled=true;show('signal','측정 완료')
    $('start').hidden=false;show('start','다시 측정');share('반응속도 테스트 5회 중앙값 '+mid+' ms')
  }
  target.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)press()})
  target.onclick=e=>{if(!e.detail)press()}
  document.addEventListener('keydown',e=>{if(e.code==='Space'&&state!=='idle'&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)press()}})
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||state==='idle')return
    clearTimeout(timer);state='idle';target.disabled=true;target.className='signal'
    show('signal','측정 중지');show('message','탭을 벗어나 측정을 중지했습니다. 다시 시작하세요.');$('start').hidden=false
  })
  listen('start',()=>{scores=[];$('times').replaceChildren();show('score','0 / 5회');$('start').hidden=$('copy').hidden=true;wait()})
}
function population(){
  const {countries,year}=JSON.parse($('countries').textContent)
  const day=seoulDay()
  let groups=[],index,score
  function reset(rand){
    const selected=shuffled(countries,rand).slice(0,20)
    // Nearby ranks make the last comparisons more challenging.
    selected.sort((a,b)=>a.population-b.population)
    groups=[]
    for(let i=0;i<10;i++){
      const first=selected.shift(),last=selected.splice(Math.floor(rand()**2*selected.length),1)[0]
      groups.push(shuffled([first,last],rand))
    }
    groups.sort((a,b)=>Math.abs(Math.log(b[1].population/b[0].population))-Math.abs(Math.log(a[1].population/a[0].population)))
    index=score=0;$('copy').hidden=true;draw()
  }
  function draw(){
    show('score',(index+1)+' / 10');show('side','정답 '+score+'개');show('message',year+'년 인구가 더 많았던 나라는?')
    $('fact').replaceChildren();$('next').hidden=true
    for(let i=0;i<2;i++){
      const b=$('country'+i),o=groups[index][i]
      b.disabled=false;b.className='nation'
      b.replaceChildren(el('span','code',o.code),el('strong','',o.name))
      b.onclick=()=>answer(i)
    }
  }
  function answer(choice){
    const pair=groups[index],winner=pair[0].population>pair[1].population?0:1
    const right=winner===choice
    if(right)score++
    for(let i=0;i<2;i++){
      const b=$('country'+i);b.disabled=true
      b.append(el('span','',format(pair[i].population)+'명'))
      if(i===winner)b.classList.add('correct')
    }
    show('side','정답 '+score+'개')
    const big=pair[winner],small=pair[1-winner]
    show('message',(right?'정답! ':'아쉬워요. ')+big.name+' 쪽이 '+format(big.population-small.population)+'명 더 많아요.')
    $('next').hidden=false;show('next','다음 문제')
    if(index===9){
      show('score',score+' / 10점');show('next','새 문제로 도전')
      share('세계 인구 퀴즈에서 10개 중 '+score+'개를 맞혔어요!')
    }
  }
  listen('next',()=>{if(index===9)reset(Math.random);else{index++;draw()}})
  reset(rng(day))
}
;({color,lights,memory,reflex,population})[tool]()
