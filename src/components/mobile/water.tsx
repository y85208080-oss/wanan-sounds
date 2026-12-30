import {useEffect,useRef} from 'react';
export function Water({still}:{still:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const canvas=ref.current!;const gl=canvas.getContext('webgl',{alpha:false,antialias:false});if(!gl)return;
 const vertex='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const fragment=`
 precision highp float;
 uniform vec2 size;uniform float time;uniform vec3 taps[8];
 float height(vec2 p){
 float h=sin(p.x*5.+time*.32)*.022+sin(p.y*7.-time*.25)*.018+sin(p.x*11.+p.y*9.+time*.4)*.008;
 for(int i=0;i<8;i++){float age=time-taps[i].z;float d=length(p-taps[i].xy);float ring=d-age*.32;if(age>0.&&age<8.)h+=sin(ring*58.)*exp(-ring*ring*70.)*exp(-age*.45)*.025;}
 return h;
 }
 void main(){vec2 p=(gl_FragCoord.xy-.5*size)/size.y;float e=.003;float h=height(p);vec2 n=vec2(height(p+vec2(e,0.))-h,height(p+vec2(0.,e))-h)/e;vec3 normal=normalize(vec3(-n,1.));vec3 light=normalize(vec3(-.4,.6,1.4));float shine=pow(max(dot(reflect(-light,normal),vec3(0.,0.,1.)),0.),26.);float broad=pow(max(dot(normal,light),0.),3.);
 vec3 base=mix(vec3(.035,.13,.14),vec3(.22,.35,.32),broad);base+=vec3(.76,.73,.53)*shine*.55;
 float glow=exp(-length(p-vec2(-.15,.15))*1.8);base+=vec3(.05,.07,.045)*glow;
 float rings=0.;for(int i=0;i<8;i++){float age=time-taps[i].z;float d=length(p-taps[i].xy);if(age>0.&&age<6.){float r=d-age*.22;rings+=exp(-r*r*1600.)*exp(-age*.5)*.28;float r2=d-age*.22+.045;rings-=exp(-r2*r2*1800.)*exp(-age*.6)*.12;}}base+=vec3(.58,.72,.53)*rings;float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*.012;
 gl_FragColor=vec4(base+grain,1.);}
 `;
 const shader=(type:number,source:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);return s};
 const program=gl.createProgram()!;const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const sz=gl.getUniformLocation(program,'size'),tm=gl.getUniformLocation(program,'time'),tp=gl.getUniformLocation(program,'taps');const taps=new Float32Array(24);for(let i=2;i<24;i+=3)taps[i]=-100;
 let clock=0,last=performance.now(),frame=0,index=0,lastTouch=0,lastAmbient=-5;
 let pointerX=0,pointerY=0,dragX=0,dragY=0,dragging=false;
 const resize=()=>{const r=canvas.getBoundingClientRect();const ratio=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(r.width*ratio);canvas.height=Math.round(r.height*ratio);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(sz,canvas.width,canvas.height);if(still)gl.drawArrays(gl.TRIANGLES,0,6)};
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 const touch=(e:PointerEvent)=>{if(still||performance.now()-lastTouch<90)return;lastTouch=performance.now();const r=canvas.getBoundingClientRect();const targetX=(e.clientX-r.left-r.width/2)/r.height,targetY=(r.height/2-(e.clientY-r.top))/r.height;pointerX+=(targetX-pointerX)*.18;pointerY+=(targetY-pointerY)*.18;const k=(index++%8)*3;taps[k]=pointerX;taps[k+1]=pointerY;taps[k+2]=clock;canvas.dataset.ripples=String(index)};
 const down=(e:PointerEvent)=>{dragging=true;canvas.setPointerCapture?.(e.pointerId);touch(e)};const up=()=>{dragging=false};canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);const move=(e:PointerEvent)=>{if(dragging)touch(e)};canvas.addEventListener('pointermove',move);
 const draw=(now:number)=>{if(!document.hidden&&!still){clock+=Math.min((now-last)/1000,.05);dragX+=(pointerX-dragX)*.055;dragY+=(pointerY-dragY)*.055}last=now;if(!still&&clock-lastAmbient>4.8){lastAmbient=clock;const k=(index++%8)*3;taps[k]=Math.sin(clock*.7)*.12;taps[k+1]=-.05+Math.cos(clock*.4)*.12;taps[k+2]=clock;}gl.uniform2f(sz,canvas.width,canvas.height);gl.uniform1f(tm,clock);gl.uniform3fv(tp,taps);if(!document.hidden)gl.drawArrays(gl.TRIANGLES,0,6);if(!still)frame=requestAnimationFrame(draw)};frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);ro.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('pointermove',move);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
 },[still]);
 return <canvas ref={ref} className="water-canvas" aria-label="触摸水面，泛起涟漪" />;
}



