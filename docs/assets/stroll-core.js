import {rng} from './core.js'

export const lengths=[5,7,9]
const all=Array.from({length:16},(_,i)=>i)
export const distance=(i,j)=>Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))
const adjacent=all.map(i=>all.filter(j=>distance(i,j)===1))
export const sumFor=(board,path)=>path.reduce((sum,i)=>sum+board[i],0)

// Count the start and finish as visited tiles. A trail may never double back.
export function trails(start,length){
  if(!adjacent[start]||!lengths.includes(length))throw new RangeError('Unexpected board or length')
  const list=[],route=[start]
  function visit(){
    if(route.length===length){list.push([...route]);return}
    for(const next of adjacent[route.at(-1)]){
      if(route.includes(next))continue
      route.push(next)
      visit()
      route.pop()
    }
  }
  visit()
  return list
}
export function createStroll(day,level=0,practice=0){
  const length=lengths[level]
  if(!length||!/^\d{4}-\d\d-\d\d$/.test(day))throw new RangeError('Unexpected puzzle key')
  const seed=Number(day.replaceAll('-',''))+level*100003+practice*1000003
  const random=rng(String(seed%2147483646+1))
  const pick=list=>list[Math.floor(random()*list.length)]
  for(let attempt=0;attempt<48;attempt++){
    const start=pick(all),board=all.map(()=>1+Math.floor(random()*9))
    const byGoal=new Map(),counts=all.map(()=>0)
    for(const route of trails(start,length)){
      const end=route.at(-1),goal=sumFor(board,route),key=end+'-'+goal
      counts[end]++
      // Reject any target with two or more distinct routes.
      byGoal.set(key,byGoal.has(key)?null:{end,goal,route})
    }
    const unique=[...byGoal.values()].filter(Boolean)
    const reasonable=unique.filter(({end})=>counts[end]>=[3,6,10][level])
    if(!reasonable.length)continue
    const {end,goal,route}=pick(reasonable)
    return {board,start,end,goal,length,route}
  }
  throw new Error('Could not build a unique trail')
}
export function nextStep(puzzle,path,next){
  const {board,end,goal,length}=puzzle
  if(path.includes(next))return 'repeat'
  if(!adjacent[path.at(-1)]?.includes(next))return 'far'
  const left=length-path.length-1
  if(next===end&&left>0)return 'early'
  if(distance(next,end)>left)return 'short'
  const sum=sumFor(board,path)+board[next]
  if(!left)return goal===sum?'win':'wrong'
  if(sum+board[end]+left-1>goal)return 'over'
  if(sum+board[end]+9*(left-1)<goal)return 'under'
  return 'ok'
}
export function clue({route},path){
  const at=path.findIndex((cell,i)=>cell!==route[i])
  const prefix=at===-1?path.length:at
  return {back:path.length-prefix,cell:route[prefix]}
}
