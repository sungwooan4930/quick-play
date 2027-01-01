import {$,el,show,listen,copy} from './ui.js'
import {decks,comparePair} from './pair-core.js'

const panels=['pick-theme','pair-round','pair-turn','pair-report']
let deck,rows,player,answers,report
const focusTitle=title=>{
  $(title).focus({preventScroll:true})
  const area=$('work').getBoundingClientRect()
  if(area.top<0||area.top+Math.min(area.height,480)>innerHeight)$('work').scrollIntoView({block:'start'})
}
function showPanel(id,title){
  for(const part of panels)$(part).hidden=part!==id
  if(title)focusTitle(title)
}
function clear(focus=true){
  deck=null
  rows=[]
  player=0
  answers=[[],[]]
  report=null
  $('pair-rows').replaceChildren()
  $('pair-dots').replaceChildren()
  for(const field of ['pair-question','pair-number','player','option-one','option-two','pair-theme','pair-score','pair-match','pair-name','pair-idea'])show(field,'')
  if($('confirm-clear').open)$('confirm-clear').close()
  showPanel('pick-theme',focus?'theme-title':null)
}
function begin(id){
  deck=id
  rows=decks[id].questions
  question()
}
function question(){
  const index=answers[player].length
  const [prompt,a,b]=rows[index]
  show('player',player?'두 번째 사람':'첫 번째 사람')
  show('pair-number',`${index+1} / ${rows.length}`)
  $('pair-meter').value=index+1
  show('pair-question',prompt)
  show('option-one',a)
  show('option-two',b)
  $('pair-back').disabled=index===0
  showPanel('pair-round','pair-question')
}
function answer(value){
  if($('pair-round').hidden)return
  answers[player].push(value)
  if(answers[player].length!==rows.length)return question()
  show('turn-title',player?'둘 다 골랐어요!':'이제 휴대폰을 건네주세요')
  show('turn-info',player?'각자 고른 답이 공개돼요. 두 사람이 함께 볼 준비가 되면 열어 주세요.':'첫 번째 사람의 답은 가렸어요. 두 번째 사람은 같은 열 문항에서 더 끌리는 쪽을 고르세요.')
  show('switch',player?'함께 결과 보기':'두 번째 사람 시작하기')
  showPanel('pair-turn','turn-title')
}
function previous(){
  if(!answers[player].length)return
  answers[player].pop()
  question()
}
function showReport(){
  report=comparePair(deck,...answers)
  const {same,different,score,name,idea}=report
  show('pair-theme',decks[deck].label)
  show('pair-name',name)
  show('pair-score',score+'%')
  show('pair-match',`같은 선택 ${same.length}개 · 다른 선택 ${different.length}개`)
  show('pair-idea',idea)
  $('pair-dots').replaceChildren(...rows.map((_,i)=>el('span',same.includes(i)?'same':'other',same.includes(i)?'✓':'↔')))
  $('pair-rows').replaceChildren(...rows.map(([q,a,b,prompt],i)=>{
    const match=same.includes(i)
    const block=el('details','pair-detail')
    const head=el('summary')
    head.append(el('span',match?'same':'other',match?'같음':'다름'),el('b','',q))
    const both=answers.map(r=>[a,b][r[i]])
    block.append(head)
    if(match)block.append(el('p','','둘 다 · '+both[0]))
    else block.append(el('p','','첫 번째 · '+both[0]),el('p','','두 번째 · '+both[1]))
    block.append(el('p','talk',prompt))
    block.open=i===(different[0]??0)
    return block
  }))
  showPanel('pair-report','pair-name')
}
for(const id of Object.keys(decks))listen(id,()=>begin(id))
listen('option-one',()=>answer(0))
listen('option-two',()=>answer(1))
listen('pair-back',previous)
listen('final-back',previous)
listen('switch',()=>{if(player===0){player=1;question()}else showReport()})
listen('pair-clear',()=>$('confirm-clear').showModal())
listen('keep',()=>$('confirm-clear').close())
listen('discard',()=>clear())
listen('retry',()=>clear())
listen('copy',()=>copy(`한칸 우리 둘 취향 테스트 · ${decks[deck].label}\n${report.name} · 일치율 ${report.score}%\n${document.querySelector('link[rel="canonical"]').href}`))
window.addEventListener('pagehide',()=>clear(false))
clear(false)
