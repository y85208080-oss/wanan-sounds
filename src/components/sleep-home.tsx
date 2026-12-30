import {useEffect,useState} from 'react';
import {useSound} from '@/hooks/use-sound';
const scenes=[{name:'海边晚安',sub:'缓缓潮汐，把今天交给海风',icon:'◡',file:'nature/waves.mp3'},{name:'林间小憩',sub:'树叶轻响，留一点安静给自己',icon:'♧',file:'nature/wind-in-trees.mp3'},{name:'溪边入梦',sub:'流水绵绵，慢慢放松下来',icon:'≈',file:'nature/river.mp3'},{name:'篝火夜话',sub:'温暖火光，陪你度过安静的夜',icon:'✧',file:'nature/campfire.mp3'}];
function Track({src,active,volume}:{src:string;active:boolean;volume:number}){useSound(src,{active,volume,loop:true});return null}
export default function SleepHome(){
 const [scene,setScene]=useState(0),[playing,setPlaying]=useState(false),[volume,setVolume]=useState(.3),[minutes,setMinutes]=useState(30),[end,setEnd]=useState<number|null>(null),[left,setLeft]=useState(0);
 useEffect(()=>{if(!end){setLeft(0);return} const tick=()=>{const remaining=Math.max(0,end-Date.now());setLeft(remaining);if(!remaining){setPlaying(false);setEnd(null)}};tick();const id=setInterval(tick,250);return()=>clearInterval(id)},[end]);
 const start=(i=scene)=>{setScene(i);setPlaying(true);setEnd(minutes?Date.now()+minutes*60000:null)};
 const changeTimer=(m:number)=>{setMinutes(m);if(playing)setEnd(m?Date.now()+m*60000:null)};
 return <main className="sleep-home"><header><a href="/">晚安片刻 <span>☾</span></a><small>给自己一段安静时间</small></header>
 <section className="intro"><p className="eyebrow">今晚，慢一点</p><h1>让声音陪你<br/>轻轻入梦。</h1><p>放下白天的忙碌，从一段自然声开始。</p></section>
 <section className="now"><div className={'orb '+(playing?'moving':'')}>☾</div><p className="eyebrow">此刻的声音</p><h2>{scenes[scene].name}</h2><p>{scenes[scene].sub}</p><button className="primary" onClick={()=>playing?(setPlaying(false),setEnd(null)):start()}>{playing?'Ⅱ 暂停声音':'▷ 一键开始助眠'}</button><p className="status" aria-live="polite">{playing?(end?'将在 '+Math.ceil(left/60000)+' 分钟后渐弱停止':'正在播放 · 不限时'):'准备好了，就开始吧'}</p></section>
 <section><div className="section-title"><h2>选一个晚安场景</h2><span>点击即播放</span></div><div className="scenes">{scenes.map((s,i)=><button key={s.file} className={'scene '+(scene===i?'selected':'')} aria-pressed={scene===i} onClick={()=>start(i)}><span>{s.icon}</span><strong>{s.name}</strong><small>{i===0?'绵延海浪':i===1?'风吹树梢':i===2?'潺潺流水':'柴火轻响'}</small></button>)}</div></section>
 <section className="settings"><h2>定时关闭</h2><p>到时间后轻轻收尾，不响铃。</p><div className="timers">{[15,30,60,0].map(m=><button key={m} aria-pressed={minutes===m} className={minutes===m?'chosen':''} onClick={()=>changeTimer(m)}>{m?m+' 分钟':'不限时'}</button>)}</div><label htmlFor="volume">播放音量 <span>{Math.round(volume*100)}%</span></label><input id="volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/><small>从舒适的小音量开始。</small></section>
 <footer>今晚辛苦了，愿你有个好梦。<br/><a href="/original">打开 Moodist 完整声音库</a><p>基于 Moodist 开源项目改编 · 自然声音陪伴</p></footer>
 {scenes.map((s,i)=><Track key={s.file} src={'/sounds/'+s.file} active={playing&&scene===i} volume={volume*(end&&left>0&&left<10000?left/10000:1)}/>)}
 </main>
}
