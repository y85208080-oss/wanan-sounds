import {useEffect,useRef,useState} from 'react';
export function SceneBackground({still,tab,scene}:{still:boolean;tab:string;scene:string}){
 const ref=useRef<HTMLVideoElement>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{const video=ref.current;if(!video)return;const update=()=>{if(still||document.hidden){video.pause();return}video.muted=true;video.defaultMuted=true;video.playbackRate=1;video.play().catch(()=>setReady(false))};update();document.addEventListener('visibilitychange',update);document.addEventListener('pointerdown',update);document.addEventListener('touchend',update);return()=>{document.removeEventListener('visibilitychange',update);document.removeEventListener('pointerdown',update);document.removeEventListener('touchend',update)}},[still]);
 return <div className={'scene-background scene-'+scene+' view-'+tab} aria-hidden="true"><video ref={ref} className={ready?'ready':''} src={`${import.meta.env.BASE_URL}videos/forest-lake-mobile.mp4`} poster={`${import.meta.env.BASE_URL}images/forest-lake.jpg`} autoPlay muted playsInline loop preload="auto" onPlaying={()=>setReady(true)} onPause={()=>setReady(false)} onError={()=>setReady(false)}/><div className="scene-shade"/><div className="scene-grain"/></div>;
}

