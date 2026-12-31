import {useState,useEffect,useRef} from 'react';
import {Howler} from 'howler';
import {SceneBackground} from './scene-background';
import {AnimatePresence,motion} from 'motion/react';
import {sounds as library} from '@/data/sounds';
import {useSoundStore} from '@/stores/sound';
import {usePresetStore} from '@/stores/preset';
import {useSettingsStore} from '@/stores/settings';
import {useSound} from '@/hooks/use-sound';
import {StoreConsumer} from '@/components/store-consumer';
import {MediaControls} from '@/components/media-controls';
import type {Sound} from '@/data/types';
const all=library.categories.flatMap(c=>c.sounds); const screenMotion={enter:(d:number)=>({x:d*24,opacity:0,filter:'blur(3px)',scale:.995}),center:{x:0,opacity:1,filter:'none',scale:1},exit:(d:number)=>({x:d*-16,opacity:0,filter:'blur(2px)',scale:.995})};
function Track({sound,fade}:{sound:Sound;fade:number}){const state=useSoundStore(s=>s.sounds[sound.id]);const playing=useSoundStore(s=>s.isPlaying);const volume=useSettingsStore(s=>s.globalVolume);const audio=useSound(sound.src,{loop:true,active:playing&&state.isSelected,volume:state.volume*volume*fade,oscillate:state.isOscillating});useEffect(()=>{if(playing&&state.isSelected)audio.play();else audio.pause()},[playing,state.isSelected,audio.play,audio.pause]);return null}
function Mobile(){
 const sound=useSoundStore(),settings=useSettingsStore(),presets=usePresetStore();
 const [tab,setTab]=useState('home'),[category,setCategory]=useState('nature'),[query,setQuery]=useState(''),[page,setPage]=useState(0),[mixPage,setMixPage]=useState(0);
 const [panel,setPanel]=useState(''),[name,setName]=useState(''),[end,setEnd]=useState<number|null>(null),[left,setLeft]=useState(0),[still,setStill]=useState(false),[note,setNote]=useState('');
 const unlockAudio=()=>{Howler.autoUnlock=true;Howler.ctx?.resume().catch(()=>{});if(settings.globalVolume===0)settings.setGlobalVolume(.65)};
 const dialog=useRef<HTMLDialogElement>(null); const [direction,setDirection]=useState(1),[scene,setScene]=useState('lake'); const gesture=useRef<{x:number;y:number;ignore:boolean}|null>(null); const appRef=useRef<HTMLDivElement>(null); const order=['home','library','mix']; const go=(next:string)=>{if(next===tab)return;setDirection(order.indexOf(next)>order.indexOf(tab)?1:-1);setTab(next);};
 const selected=all.filter(s=>sound.sounds[s.id].isSelected); useEffect(()=>{if(!selected.length)useSoundStore.getState().pause()},[selected.length]);
 useEffect(()=>{if(panel)dialog.current?.showModal();else dialog.current?.close()},[panel]);
 useEffect(()=>{if(!end){setLeft(0);return}const tick=()=>{const l=Math.max(0,end-Date.now());setLeft(l);if(!l){useSoundStore.getState().pause();setEnd(null);setNote('定时结束，晚安。')}};tick();const id=setInterval(tick,250);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick)}},[end]);
 const filtered=all.filter(s=>query?s.label.includes(query):category==='favorites'?sound.sounds[s.id].isFavorite:library.categories.find(c=>c.id===category)?.sounds.some(x=>x.id===s.id));
 const maxPage=Math.max(1,Math.ceil(filtered.length/6));const safePage=Math.min(page,maxPage-1);
 const toggle=(id:string)=>{if(sound.sounds[id].isSelected)sound.unselect(id);else{unlockAudio();sound.select(id);sound.play()}};
 const play=()=>{if(sound.isPlaying)sound.pause();else{unlockAudio();if(!selected.length)sound.override({'light-rain':.4,'wind-in-trees':.2});sound.play()}};
 const fade=end&&left<10000?left/10000:1;
 const mix=(values:Record<string,number>)=>{unlockAudio();sound.override(values,true);sound.play();go('home')};
return <div ref={appRef} className={'phone-app tab-'+tab+(sound.isPlaying?' is-playing':'')+(still?' motion-paused':'')} onTouchStart={e=>{const t=e.touches[0];gesture.current={x:t.clientX,y:t.clientY,ignore:!!(e.target as HTMLElement).closest('input,dialog')};}} onTouchMove={e=>{const start=gesture.current;if(!start||start.ignore||panel)return;const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y;if(Math.abs(dx)>Math.abs(dy)*1.2&&!still){appRef.current?.style.setProperty('--swipe-shift',(14*Math.tanh(dx/180))+'px');appRef.current?.style.setProperty('--drag-blur',Math.min(2.2,Math.abs(dx)/100)+'px')}}} onTouchCancel={()=>{gesture.current=null;appRef.current?.style.setProperty('--swipe-shift','0px');appRef.current?.style.setProperty('--drag-blur','0px')}} onTouchEnd={e=>{const start=gesture.current;gesture.current=null;appRef.current?.style.setProperty('--swipe-shift','0px');appRef.current?.style.setProperty('--drag-blur','0px');if(!start||start.ignore||panel)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){const i=Math.max(0,Math.min(2,order.indexOf(tab)+(dx<0?1:-1)));go(order[i]);}}}>
 <SceneBackground still={still} tab={tab} scene={scene}/>
 <header className="app-header"><div><strong>晚安片刻</strong><span>把时间，还给自己</span></div><button className="round" aria-label={still?'开启动效':'暂停动效'} onClick={()=>setStill(!still)}>{still?'◌':'≈'}</button></header>
 <div className="screen-stage"><AnimatePresence initial={false} custom={direction}>
 {tab==='home'?<motion.main key="home" custom={direction} initial={still?false:'enter'} animate="center" exit={still?undefined:'exit'} variants={screenMotion} transition={{type:'spring',stiffness:230,damping:29}} className="app-home">
 <div className="home-title"><span className="live-caption"><i/>山 水 之 间 · 此 刻</span><h1>把自己，<br/>交还给自然。</h1><p>{selected.length?selected.slice(0,2).map(s=>s.label).join(' · ')+(selected.length>2?' 等 '+selected.length+' 种声音':''):'风在动，水在流。你可以慢一点。'}</p></div>
 <div className="touch-hint"><button className="diy-entry" onClick={()=>go('library')}><span>调制我的声音 <b>↗</b></span><small>选声音 · 调比例 · 保存专属晚安</small></button></div>
 <div className="home-bottom"><div className="diy-hook">84 种声音 · 自己调一场晚安</div><div className="scene-pills"><button aria-pressed={scene==='lake'} onClick={()=>setScene('lake')}>晨雾</button><button aria-pressed={scene==='dusk'} onClick={()=>setScene('dusk')}>暮色</button><button aria-pressed={scene==='night'} onClick={()=>setScene('night')}>月夜</button></div><p aria-live="polite">{note|| (sound.isPlaying?'声音正在陪伴你':'准备好了，就开始吧')}</p><div className="quick-scenes"><button onClick={()=>mix({'light-rain':.4,'wind-in-trees':.2})}>雨夜</button><button onClick={()=>mix({waves:.4,campfire:.15})}>海边</button><button onClick={()=>mix({'brown-noise':.3})}>深静</button></div></div>
 </motion.main>:tab==='library'?<motion.main key="library" custom={direction} initial={still?false: 'enter'} animate="center" exit={still?undefined: 'exit'} variants={screenMotion} transition={{type:'spring',stiffness:260,damping:30}} className="library-screen">
 <div className="screen-heading"><h1>声音馆</h1><button onClick={()=>{setCategory('favorites');setQuery('');setPage(0)}} aria-pressed={category==='favorites'}>♡ 收藏</button></div>
 <input className="sound-query" aria-label="搜索声音" placeholder="搜索全部 84 种声音" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
 <div className="category-grid">{library.categories.map(c=><button key={c.id} aria-pressed={category===c.id&&!query} onClick={()=>{setCategory(c.id);setQuery('');setPage(0)}}>{c.title}</button>)}</div>
 <div key={category+query+safePage} className="sound-grid">{filtered.slice(safePage*6,safePage*6+6).map(s=><div className={'sound-tile '+(sound.sounds[s.id].isSelected?'on':'')} key={s.id}><button className="sound-choice" aria-pressed={sound.sounds[s.id].isSelected} aria-label={'选择'+s.label} onClick={()=>toggle(s.id)}>{s.icon}<span>{s.label}</span></button><button className="favorite" aria-label={'收藏'+s.label} aria-pressed={sound.sounds[s.id].isFavorite} onClick={()=>sound.toggleFavorite(s.id)}>{sound.sounds[s.id].isFavorite?'♥':'♡'}</button></div>)}</div>
 {!filtered.length&&<p className="empty">还没有匹配的声音</p>}
 <div className="pager"><button disabled={!safePage} onClick={()=>setPage(safePage-1)}>←</button><span>{safePage+1} / {maxPage} · {filtered.length} 种声音</span><button disabled={safePage>=maxPage-1} onClick={()=>setPage(safePage+1)}>→</button></div>
 </motion.main>:<motion.main key="mix" custom={direction} initial={still?false:'enter'} animate="center" exit={still?undefined:'exit'} variants={screenMotion} transition={{type:'spring',stiffness:210,damping:27}} className="mix-screen">
 <div className="screen-heading"><h1>我的混音</h1><button onClick={()=>setPanel('presets')}>已保存</button></div><p className="mix-desc">每一种声音，都可以轻一点。</p>
 <div className="mix-list">{selected.slice(mixPage*4,mixPage*4+4).map(s=><div className="mix-row" key={s.id}><label htmlFor={'volume-'+s.id}>{s.icon}{s.label}</label><button aria-label={'移除'+s.label} onClick={()=>{sound.unselect(s.id);setMixPage(0)}}>×</button><input id={'volume-'+s.id} aria-label={s.label+'音量'} type="range" min="0" max="1" step=".01" value={sound.sounds[s.id].volume} onChange={e=>sound.setVolume(s.id,Number(e.target.value))}/></div>)}</div>
 {!selected.length?<div className="empty"><p>选几种喜欢的声音，调成你的晚安。</p><button onClick={()=>go('library')}>去声音馆 →</button></div>:<><div className="pager"><button disabled={!mixPage} onClick={()=>setMixPage(mixPage-1)}>←</button><span>{selected.length} 种声音 · 第 {mixPage+1} 页</span><button disabled={(mixPage+1)*4>=selected.length} onClick={()=>setMixPage(mixPage+1)}>→</button></div><button className="save-mix" onClick={()=>setPanel('save')}>＋ 保存这份安静</button></>}
 </motion.main>}</AnimatePresence></div>
 <section className="player"><div className="player-info"><span>{selected.length?selected.length+' 种声音已选择':'从一场小雨开始'}</span><button onClick={()=>setPanel('timer')}>{end?Math.ceil(left/60000)+' 分钟后停止':'◷ 睡眠定时'}</button></div><div className="player-controls"><button className="round" aria-label="总音量" onClick={()=>setPanel('volume')}>♬</button><button className="main-play" aria-label={sound.isPlaying?'暂停':'播放'} onClick={play}>{sound.isPlaying?'Ⅱ':'▷'}<span>{sound.isPlaying?'暂停':'开始聆听'}</span></button><button className="round" aria-label="调整混音" onClick={()=>go('mix')}>☷</button></div></section>
 <nav className="app-tabs" aria-label="主导航">{[['home','◌','此刻'],['library','▦','声音馆'],['mix','☷','混音']].map(([id,icon,label])=><button key={id} aria-current={tab===id?'page':undefined} onClick={()=>go(id)}>{tab===id&&<motion.i layoutId="active-tab" className="active-tab" transition={still?{duration:0}:{type:'spring',stiffness:300,damping:30}}/>}<span>{icon}</span>{label}</button>)}</nav>
 <dialog ref={dialog} className="app-dialog" onCancel={()=>setPanel('')} onClick={e=>{if(e.target===e.currentTarget)setPanel('')}}><div className="dialog-top"><h2>{({timer:'睡眠定时',volume:'播放音量',save:'保存混音',presets:'已保存的混音'} as Record<string,string>)[panel]}</h2><button aria-label="关闭" onClick={()=>setPanel('')}>×</button></div>
 {panel==='timer'&&<><p>结束前 10 秒渐弱，不响铃。</p><div className="timer-options">{[15,30,60,90].map(m=><button key={m} onClick={()=>{setEnd(Date.now()+m*60000);setLeft(m*60000);if(!selected.length)sound.override({'light-rain':.4});sound.play();setPanel('');setNote('')}}>{m} 分钟</button>)}</div><button className="plain-action" onClick={()=>{setEnd(null);setPanel('')}}>不限时 / 取消定时</button></>}
 {panel==='volume'&&<><label htmlFor="master-volume">总音量 {Math.round(settings.globalVolume*100)}%</label><input id="master-volume" type="range" min="0" max="1" step=".01" value={settings.globalVolume} onChange={e=>settings.setGlobalVolume(Number(e.target.value))}/><p>以舒适的小音量聆听。</p></>}
 {panel==='save'&&<form onSubmit={e=>{e.preventDefault();presets.addPreset(name.trim()||'我的晚安',Object.fromEntries(selected.map(s=>[s.id,sound.sounds[s.id].volume])));setPanel('');setName('');setNote('混音已保存')}}><input aria-label="混音名称" value={name} maxLength={30} onChange={e=>setName(e.target.value)} placeholder="给这份安静起个名字"/><button className="save-mix" type="submit">保存</button></form>}
 {panel==='presets'&&<div className="preset-list">{presets.presets.length?presets.presets.map(p=><div key={p.id}><button onClick={()=>{mix(p.sounds);setPanel('')}}>{p.label} ▷</button><button aria-label={'删除'+p.label} onClick={()=>presets.deletePreset(p.id)}>×</button></div>):<p>保存的混音会出现在这里。</p>}</div>}
 </dialog>
 <MediaControls/>{all.map(s=><Track key={s.id} sound={s} fade={fade}/>)}
 </div>
}
export default function MobileApp(){return <StoreConsumer><Mobile/></StoreConsumer>}







