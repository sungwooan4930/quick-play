import {$,el,show,listen,stat,copy} from './ui.js'
import {quizResult} from './core.js'
const travel=document.body.dataset.tool==='quiz'
const tests = travel?{
  title:'주말 여행 유형',axes:[['계획','즉흥'],['활동','휴식']],
  questions:[
    ['기차표를 예매하고 제일 먼저 하는 일은?','지도에 가고 싶은 곳과 동선을 표시한다','숙소만 정하고 나머지는 도착해서 결정한다'],
    ['호텔에 짐을 풀었어요. 첫 한 시간은?','동네를 한 바퀴 걸어본다','창밖을 보며 차 한 잔을 마신다'],
    ['점심 식당 대기가 한 시간이라면?','미리 저장한 다른 후보를 확인한다','길 건너 눈에 들어온 식당에 간다'],
    ['해 질 무렵, 딱 한 곳 더 갈 수 있다면?','계단을 올라 전망대에서 노을을 본다','강가 벤치에 앉아 하늘을 본다'],
    ['여행 마지막 날 아침에 비가 온다면?','비 오는 날을 위해 골라둔 전시에 간다','가까운 곳에서 우산을 쓰고 발길 닿는 대로 간다'],
    ['기차가 두 시간 늦게 출발한대요.','역 근처 자전거 대여소를 찾는다','역 안의 책방에서 천천히 책을 고른다']
  ],
  subtitle:'추천하는 하루 코스',
  types:[
   ['동선 설계자','시간표와 지도를 함께 볼 때 여행이 더 즐거워요. 짧은 일정에도 보고 싶은 장소를 알차게 넣는 편이죠.','오전 성곽길 산책, 점심 시장 투어, 오후 예약 전시를 추천해요. 이동 사이마다 20분을 비워 두면 예상 밖의 풍경도 놓치지 않아요.'],
   ['쉼표 수집가','편안한 시간을 확보하려고 미리 준비하는 타입이에요. 자리가 좋은 카페와 조용한 숙소를 찾아내는 데 강해요.','창가 브런치를 예약하고, 걸어서 닿는 정원과 티룸을 즐겨 보세요. 오후 일정 하나는 취소해도 좋은 선택지로 남겨 두세요.'],
   ['골목 탐험가','걷다가 만나는 것이 여행의 하이라이트예요. 정해진 목적지보다 예상하지 못한 발견에서 더 많은 이야기를 얻어요.','먼저 큰 공원에 들렀다가 하천 산책로를 따라 걸어 보세요. 새로 발견한 가게에서 간식도 사 보고 돌아가는 차편만 미리 확인해요.'],
   ['느긋한 관찰자','낯선 동네에 잠깐 살아 보듯 여유롭게 여행해요. 멀리 나가는 대신 마음에 드는 자리를 오래 기억해요.','늦잠 뒤 가까운 빵집에서 식사하고 독립 서점을 들러 보세요. 엽서 한 장에 오늘 가장 오래 눈길이 머문 장면을 적어 봐요.']
  ]
}:{
  title:'나와 닮은 카페 메뉴',axes:[['익숙함','새로움'],['함께','혼자']],
  questions:[
    ['빈 오후에 어디로 갈까요?','내 자리가 있는 단골집','어제 처음 본 골목 안 카페'],
    ['카페에 도착하자 친구에게 전화가 왔어요.','시간 되면 같이 앉자고 한다','잠깐 혼자 쉬고 나중에 만나기로 한다'],
    ['메뉴판 앞에서 마음이 가는 건?','늘 주문하는 실패 없는 메뉴','처음 듣는 재료가 들어간 계절 메뉴'],
    ['두 자리가 비어 있어요. 어디에 앉을까요?','옆자리와 이야기를 나누기 좋은 긴 테이블','사람들 시선이 닿지 않는 창가의 작은 자리'],
    ['카페에 음악 신청 노트가 있다면?','가사를 외운 오래된 애창곡을 적는다','최근에 처음 알게 된 밴드 이름을 적는다'],
    ['디저트를 고를 시간이에요.','여러 조각을 사서 친구와 나눈다','먹고 싶은 한 조각을 골라 나만의 시간을 갖는다']
  ],
  subtitle:'이런 한 시간이 잘 어울려요',
  types:[
   ['포근한 카페라떼','낯익은 자리와 좋아하는 사람을 소중하게 여겨요. 오랜만에 만난 사람도 금세 마음을 놓게 하는 분위기를 지녔어요.','단골집에서 오랜 친구를 만나 각자 지난달에 가장 좋았던 일을 하나씩 나눠 보세요.'],
   ['담백한 드립커피','내 속도를 지키는 데 익숙하고, 같은 풍경에서도 미세한 차이를 잘 발견해요. 반복되는 일상에 나만의 의식이 있어요.','좋아하는 자리에서 읽다 만 책 한 장을 펴고, 오늘 기억에 남는 문장을 노트에 옮겨 적어 보세요.'],
   ['톡톡 튀는 자몽소다','새로 발견한 즐거움을 다른 사람과 나누는 걸 좋아해요. 이달의 메뉴를 친구에게 먼저 알려 주는 쪽이죠.','친구와 처음 가는 가게에서 서로 다른 메뉴를 고르고, 한 줄 평을 적어 비교해 보세요.'],
   ['은은한 유자 말차','새로운 조합을 혼자 천천히 탐색하는 편이에요. 모두가 이야기하는 유행보다 우연히 발견한 취향을 오래 간직해요.','처음 보는 가게에 들러 계절 메뉴를 골라 보세요. 색이나 향을 세 단어로 기록하면 나만의 취향 지도가 만들어져요.']
  ]
}
const answers=[]
function render(focus=true){
  const n=answers.length,done=n===tests.questions.length
  $('result').hidden=!done;$('quiz-main').hidden=done
  show('counter',done?'선택 완료':(n+1)+' / '+tests.questions.length)
  $('meter').value=Math.min(n+1,tests.questions.length)
  if(!done){
    const [q,a,b]=tests.questions[n]
    show('question',q);show('a',a);show('b',b);$('back').disabled=n===0
    if(focus)$('question').focus({preventScroll:true})
    return
  }
  const {sums,index}=quizResult(answers)
  const [type,desc,route]=tests.types[index]
  show('pretitle',tests.title);show('type',type);show('about-type',desc)
  show('advice',tests.subtitle);show('route',route)
  $('breakdown').replaceChildren(...sums.map((s,i)=>stat(tests.axes[i][0]+' '+(3-s)+'회',tests.axes[i][1]+' '+s+'회')))
  $('type').focus({preventScroll:true})
  $('copy').onclick=()=>copy(tests.title+'은 ‘'+type+'’! '+route+'\n'+location.origin+location.pathname)
}
for(const [i,id] of ['a','b'].entries())listen(id,()=>{if(answers.length<6){answers.push(i);render()}})
listen('back',()=>{answers.pop();render()})
for(const id of ['retry','restart'])listen(id,()=>{answers.length=0;render()})
render(false)
