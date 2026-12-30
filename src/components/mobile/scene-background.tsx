import {useEffect,useRef,useState} from 'react';
export function SceneBackground({still,tab,scene}:{still:boolean;tab:string;scene:string}){
 const ref=useRef<HTMLVideoElement>(null);const [ready,setReady]=useState(false);
 useEffect(()=>{const video=ref.current;if(!video)return;const update=()=>{if(still||document.hidden)video.pause();else{video.muted=true;video.playbackRate=.85;video.play().catch(()=>setReady(false))}};update();document.addEventListener('visibilitychange',update);document.addEventListener('pointerdown',update);return()=>{document.removeEventListener('visibilitychange',update);document.removeEventListener('pointerdown',update)}},[still]);
 return <div className={'scene-background scene-'+scene+' view-'+tab} aria-hidden="true"><video ref={ref} className={ready?'ready':''} src={`${import.meta.env.BASE_URL}videos/forest-lake.mp4`} poster={`${import.meta.env.BASE_URL}images/forest-lake.jpg`} autoPlay muted playsInline loop preload="auto" onPlaying={()=>setReady(true)}/><div className="scene-shade"/><div className="scene-grain"/></div>;
}
