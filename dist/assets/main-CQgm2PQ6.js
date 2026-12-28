import{p as g,b as xo,s as nt,t as En,a as gd,T as So,c as Ml,d as tr,e as nr,f as Ir,g as Eu}from"./index-Dxs7_2Pf.js";let mn=29;const on=2*Math.PI;function wu(i){mn=i}const mt=(i,e)=>Math.hypot(i.x-e.x,i.z-e.z);function El(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296}const vd=["#16d6b7","#ff6699","#ad89ff","#ff963c","#5aa4ff","#ff6380","#f8bf20","#7ece43","#766eff"],Tu=["You","Peach","Violet","Citrus","Bubbles","Berry","Sunny","Bud","Stardust"],Au=[0,10,24,44,72,110],_d=["Sprout","Scout","Sprite","Bloom","Royal","Dragon"];function wl(i=456,e=mn,t=145){const n=El(i),s=[],a=e+1;for(let o=-a;o<=a;o+=2)for(const c of[-a,a])s.push({x:o,z:c},{x:c,z:o});for(const[o,c]of[[-5,-2],[5.6,-2.6],[6,3.4],[-6,4],[-3.8,-5],[3.8,-5],[-8,0],[8,0]])s.push({x:o,z:c});const r=e-2;for(let o=0;o<t;o++){const c={x:n()*2*r-r,z:n()*2*r-r};Math.abs(c.x)<8&&Math.abs(c.z)<6||s.some(l=>mt(c,l)<2.7)||s.push(c)}return s}let ki=wl();function Cu(i){ki=i}class Zl{id;x;z;angle=0;goal=0;score=0;eaten=0;safe=0;ice=0;meal=10;think=0;portalCd=0;radius=.68;path=[];constructor(e,t=0,n=0){this.id=e,this.x=t,this.z=n,this.reset()}get level(){return Au.filter(e=>e<=this.eaten).length-1}reset(){this.path=Array.from({length:110},(e,t)=>({x:this.x-.17*t*Math.cos(this.angle),z:this.z-.17*t*Math.sin(this.angle)}))}get count(){return Math.min(109,18+this.eaten)}follow(){let e=this;for(let t=0;t<109;t++){const n=this.path[t],s=mt(n,e);if(s<.001)break;const a=.17/s;n.x=e.x+(n.x-e.x)*a,n.z=e.z+(n.z-e.z)*a,e=n}}}const At=(i,e,t,n,s,a,r,o,c)=>({name:i,candy:e,seconds:t,theme:n,size:s,trees:a,speed:r,seed:o,...c}),xt=[At("Sprout Field",6,30,"meadow",29,145,1,101),At("Daisy Dash",10,35,"meadow",28,150,1,202),At("Petal Drift",15,40,"meadow",29,160,1.05,303),At("Sunbeam Meadow",20,45,"meadow",27,155,1.05,404),At("Honey Trail",18,40,"honey",28,165,1.05,505),At("Buzz Garden",24,45,"honey",27,175,1.1,606),At("Nectar Maze",30,50,"honey",26,205,1.1,707,{portals:!0}),At("Queen's Grove",38,55,"honey",28,170,1.15,808),At("Twilight Orchard",32,45,"moon",27,160,1.1,909),At("Starfruit Hollow",38,50,"moon",26,170,1.15,1010,{movers:2}),At("Moonpetal Vale",44,55,"moon",27,165,1.15,1111,{portals:!0}),At("Lunar Crown",52,60,"moon",25,180,1.2,1212),At("Crystal Hollow",40,50,"frost",26,175,1.15,1313),At("Icecap Run",46,55,"frost",25,185,1.2,1414,{ice:!0}),At("Aurora Cave",52,60,"frost",27,175,1.2,1515,{movers:3}),At("Frozen Crown",60,65,"frost",26,190,1.25,1616,{ice:!0}),At("Ember Garden",48,55,"dusk",28,180,1.2,1717),At("Sunset Grove",55,60,"dusk",29,185,1.25,1818,{movers:2}),At("Dragon's Rest",62,65,"dusk",27,195,1.25,1919),At("Full Bloom",70,75,"dusk",30,200,1.3,2020)],gn=[{name:"Meadow",theme:"meadow"},{name:"Honey Garden",theme:"honey"},{name:"Moon Orchard",theme:"moon"},{name:"Frost Cavern",theme:"frost"},{name:"Dusk Grove",theme:"dusk"}],Dn=4,br="bloom:guest:trail:",yd=i=>br+i,bd=i=>br+"stars:"+i;let ct=0;try{const i=Number(localStorage.getItem(br+"cleared"));Number.isInteger(i)&&i>0&&i<=xt.length&&(ct=i)}catch{}const ya=Number(g.claims.trail);Number.isInteger(ya)&&ya>ct&&ya<=xt.length&&(ct=ya);function Rn(i){try{return Number(localStorage.getItem(bd(i)))||0}catch{return 0}}const Ql=(i,e)=>{try{const t=Math.min(3,Math.max(0,Math.floor(e)));t>Rn(i)&&localStorage.setItem(bd(i),String(t))}catch{}};function Ru(i,e=1){if(!xt[i]||i>ct)return"";if(i<ct)return Ql(i,e),"";const t=JSON.stringify(g);g.claims.trail=String(i+1);const n=g.awardXP(30);if(!g.commit(t))return null;ct++,Ql(i,e);try{localStorage.setItem(br+"cleared",String(ct))}catch{}return n}const Pu=i=>Math.max(0,Math.min(Dn,ct-i*Dn)),Lu=i=>Array.from({length:Dn},(e,t)=>Rn(i*Dn+t)).reduce((e,t)=>e+t,0),Du=[{btn:[40.8,72.8,19.4,22.7],plate:[44.1,84.3,11.4,10.4]},{btn:[25.3,64.8,18.4,21.2],plate:[27.2,72.3,11.4,12.9]},{btn:[55.3,53.8,19.4,16.7],plate:[57.8,63.8,12.4,6.2],lock:[62.2,57.8,4.3,6]},{btn:[70.3,39.8,16.4,16.2],plate:[72.8,49.3,12.4,6.2],lock:[78.2,44.3,4.3,5.8]},{btn:[43.3,26.8,17.4,16.7],plate:[44.8,36.8,12.4,6.2],lock:[49.7,31.3,4.3,5.8]}];function ec(i,e){return`left:${((i[0]-e[0])/e[2]*100).toFixed(2)}%;top:${((i[1]-e[1])/e[3]*100).toFixed(2)}%;width:${(i[2]/e[2]*100).toFixed(2)}%;height:${(i[3]/e[3]*100).toFixed(2)}%`}let xd=null;function Iu(i){const e=document.getElementById("chapterBox"),t=document.getElementById("chapterLevels");document.getElementById("chapterTitle").textContent=`${i+1}. ${gn[i].name}`,t.replaceChildren();for(let n=0;n<Dn;n++){const s=i*Dn+n,a=xt[s],r=s>ct,o=s<ct,c=Rn(s);let l=0;try{l=Number(localStorage.getItem(yd(s)))||0}catch{}const d=document.createElement("button");d.className="chLevel",d.disabled=r,d.setAttribute("aria-label",`Level ${s+1} ${a.name}, ${a.candy} candy in ${a.seconds} seconds, ${r?"locked":o?`${c} stars, best ${l}`:"available"}`),d.innerHTML=`<span class="chName">${s+1}. ${a.name}</span><span class="chGoal">${r?"🔒":`${a.candy} candy · ${a.seconds}s`}</span><span class="stars">${"★".repeat(c)}<span class="off">${"★".repeat(3-c)}</span></span><span class="chBest">${o?"Best "+l:""}</span>`,r||(d.onclick=()=>{e.close(),xd?.(s)}),t.append(d)}document.getElementById("chapterBack").onclick=()=>{e.close(),Tl()},e.open||e.showModal()}function Tl(){const i=document.getElementById("trail"),e=document.getElementById("trailLevels");e.replaceChildren(),document.getElementById("trailProgress").textContent=`${ct}/${xt.length}`,gn.forEach((t,n)=>{const s=Du[n],a=n*Dn>ct,r=Pu(n),o=document.createElement("button");if(o.className="trailLv",o.style.cssText=`left:${s.btn[0]}%;top:${s.btn[1]}%;width:${s.btn[2]}%;height:${s.btn[3]}%`,o.disabled=a,o.setAttribute("aria-label",`Chapter ${n+1} ${t.name}, ${r} of ${Dn} levels cleared${a?", locked":""}`),!a&&s.lock){const l=document.createElement("span");l.className="trailLockPatch",l.style.cssText=ec(s.lock,s.btn),o.append(l)}const c=document.createElement("span");c.className="trailPlate "+(a?"locked":r===Dn?"done":"current"),c.style.cssText=ec(s.plate,s.btn),c.innerHTML=`<b>${n+1}. ${t.name}</b><small>${a?"\\u{1F512} Locked":`${r}/${Dn} · ★${Lu(n)}`}</small>`,o.append(c),a||(o.onclick=()=>{i.close(),Iu(n)}),e.append(o)}),document.getElementById("trailBack").onclick=()=>i.close(),i.open||i.showModal()}function Nu(i,e){xd=e;const t=document.createElement("button");t.id="trail",t.style.cssText="left:37%;top:77%;width:58%;height:10%;background:#ffe299;color:#573219;text-align:center;font:bold 2cqw sans-serif;border-radius:3cqw;box-shadow:0 .35cqw #a56532",t.textContent=`Bloom Trail · ${ct}/${xt.length} cleared`,t.onclick=()=>Tl(),i.append(t)}const Al=["Giant","Star","Fire","Ice","Bolt","Rainbow","Ghost","Gold"],ir=["#64ec73","#ffde37","#ff5b35","#51d8ff","#ffbd13","#ff70cc","#b690ff","#ffa91a"],Sd=["Candy Rain","Golden Hour","The Hunt","Twilight Mist","Chest Rush","Magnet Storm"],Uu=["Feast · Extra candy","Gale · Faster rivals","Lucky · More gold candy"],Cl=()=>{const i=new Date;return i.getFullYear()*1e4+(i.getMonth()+1)*100+i.getDate()},Os=(i,e,t)=>Math.min(t,Math.max(e,i)),Bn=(i,e,t)=>({x:i.x+Math.cos(e)*t,z:i.z+Math.sin(e)*t});class js{levelIndex=-1;get goal(){return xt[this.levelIndex]}get cleared(){return!!this.goal&&this.life>0&&this.player.eaten>=this.goal.candy}get trailOver(){return!!this.goal&&(this.cleared||!this.life||this.time>=this.goal.seconds-1e-8)}get raceOver(){return this.race>0&&this.snakes.some(e=>e.eaten>=this.race)}get raceWon(){return this.race>0&&this.player.eaten>=this.race}player=new Zl(0);snakes=[this.player];team=!1;speedMul=1;race=0;boss=!1;bossDown=!1;portals=[];movers=[];iceZones=[];frozenByBot=new Set;bots=Array.from({length:9},()=>({power:-1,left:0,cd:0,dash:0,target:-1}));friendly(e,t){return e===t||this.team&&e.id%3===t.id%3}ally(e){return this.friendly(this.player,e)}food=[];shots=[];time=0;life=3;combo=0;maxCombo=0;chain=0;kills=0;power=-1;left=0;cd=[0,0,0,0];active=[0,0,0];pack=0;applyPack(e){if(this.pack=e,e&1&&(this.active[2]=6),e&2&&(this.active[0]=15),e&4&&(this.active[1]=12),e&16)for(const t of this.snakes)t.id&&!this.ally(t)&&(t.ice=6)}event=-1;timer=14;hit=0;msg="Spawn shield · 5s";notice=2;rand;mod=-1;seed;effects=[];constructor(e,t){wu(t?.size??29),Cu(t?.grove??wl()),this.speedMul=t?.speed??1,this.race=t?.race??0,this.boss=t?.boss??!1,this.seed=e??Math.floor(Math.random()*4294967296),this.rand=El(this.seed),e&&(this.mod=e%3),this.player.safe=5;for(let s=1;s<=8;s++){const a=this.spot(7),r=new Zl(s,a.x,a.z);r.radius=.46,this.snakes.push(r)}if(this.boss){const s=this.snakes[1];s.eaten=55,s.radius=1.05}const n=s=>{let a=this.spot(s);for(let r=0;r<40&&this.portals.some(o=>mt(o,a)<11);r++)a=this.spot(s);return a};if(t?.portals){const s=["#22d3ee","#f472b6"];for(let a=0;a<2;a++)for(let r=0;r<2;r++){const o=n(6);this.portals.push({x:o.x,z:o.z,r:1.15,color:s[a]})}}for(let s=0;s<(t?.movers??0);s++){const a=this.spot(7),r=this.rand()*on;this.movers.push({bx:a.x,bz:a.z,x:a.x,z:a.z,ax:Math.cos(r),az:Math.sin(r),range:3+this.rand()*2.5,speed:.7+this.rand()*.6,phase:this.rand()*on})}if(t?.ice)for(let s=0;s<2;s++){const a=this.spot(7);this.iceZones.push({x:a.x,z:a.z,r:4.2})}for(let s=0;s<(this.mod===0?570:420);s++)this.food.push({...s<6?{x:1.3+s*.93,z:.1*Math.sin(s)}:this.spot(2),kind:s<6?s%3:this.candy(),wait:0});for(let s=0;s<32;s++)this.food.push({...s===0?{x:7,z:0}:s===1?{x:-2,z:-2.4}:this.spot(5),kind:4+s%8,wait:0});for(let s=0;s<7;s++)this.food.push({...s?this.spot(6):{x:3,z:2.7},kind:12,wait:0})}candy(){return this.rand()<(this.mod===2?.18:.1)?3:Math.floor(this.rand()*3)}spot(e){for(let t=0;t<150;t++){const n=mn-1,s={x:this.rand()*2*n-n,z:this.rand()*2*n-n};if(mt(s,this.player)>e&&!ki.some(a=>mt(a,s)<1.2))return s}return{x:0,z:3}}say(e){this.msg=e,this.notice=1.6}fx(e,t,n,s="fx",a=!1){this.effects.push({x:e.x,z:e.z,color:t,tone:n,kind:s,mine:a})}get magnet(){return Math.max(this.active[0]||this.event===5||this.power===7?5:0,[3,5].includes(this.power)?3:0)}get strong(){return this.active[1]>0||this.active[2]>0||[0,1,7].includes(this.power)}skill(e){if(!(this.cd[e]>0||!this.life)){if(e<3)this.active[e]=Math.max(this.active[e],[5,5,3][e]),this.cd[e]=[10,13,6][e],this.say(["Magnet on!","Shield up!","Dash!"][e]);else if(this.power===2)this.cd[3]=.5,this.shots.push({x:this.player.x,z:this.player.z,a:this.player.angle,life:1.4});else if(this.power===3){this.cd[3]=2;for(const t of this.snakes.slice(1))!this.ally(t)&&mt(t,this.player)<6&&(this.frozenByBot.delete(t),t.ice=3)}else return;this.fx(this.player,"#fff09e",880,"skill",!0)}}eat(e,t){const n=t.kind;if(t.wait=n===12?26:n>=4?16:this.event===0?.45:2,e.meal=0,n>=4){if(e.id){const a=this.bots[e.id];a.power=n===12?Math.floor(this.rand()*8):n-4,a.left=6,n===12&&(e.score+=this.event===4?150:100),this.fx(e,ir[a.power],650,"power",!1);return}this.power=n===12?Math.floor(this.rand()*8):n-4,this.left=12,this.cd[3]=0,n===12&&(e.score+=this.event===4?150:100),this.say((n===12?"Chest · ":"")+Al[this.power]+" mode"),this.fx(e,ir[this.power],950,n===12?"chest":"power",!0);return}const s=e.level;if(e.eaten++,e.id){const a=this.bots[e.id].power;e.score+=(n===3?50:10)*(a===7||a===5?2:1);return}this.combo++,this.maxCombo=Math.max(this.combo,this.maxCombo),this.chain=2.6,e.score+=(n===3?50:10)*(this.power===7?3:this.power===5?2:1)*(this.event===1?3:1)*Math.min(5,1+Math.floor(this.combo/5)),this.fx(t,"#fff4a2",490+this.combo%12*40,"eat",!0),e.level>s&&(e.safe=Math.max(e.safe,2),this.say("Evolved · "+_d[e.level]),this.fx(e,"#ff76a7",1200,"evolve",!0))}defeat(e,t=this.player){this.frozenByBot.delete(e),this.boss&&e.id===1&&!this.bossDown&&(this.bossDown=!0,e.eaten=0,t.score+=300,t.id||this.say("Boss down! +300")),t.score+=t.id?50:75,t.id||this.kills++,Object.assign(this.bots[e.id],{power:-1,left:0,dash:0,cd:3,target:-1}),this.fx(e,"#ff879e",230,"ko",!t.id),Object.assign(e,this.spot(9),{safe:3,think:0,ice:0,score:Math.max(0,e.score-50)}),e.reset()}strength(e){if(e.ice>0)return-1;const t=e.id?[0,1,7].includes(this.bots[e.id].power):this.strong;return e.level+(t?6:0)}steer(e){const t=this.bots[e.id],n=this.strength(e);let s,a=1/0,r=!1;for(const c of this.snakes){if(this.friendly(e,c)||c.safe>0||(c.id?this.bots[c.id].power:this.power)===6)continue;const l=mt(e,c),d=n-this.strength(c),f=d<0&&l<5,p=!c.id&&(this.event===2||e.id%3===0&&l<7);if(!f&&!p&&(l>6||d<=0&&t.power!==2&&t.power!==3))continue;const h=f?l-10:l;h<a&&(s=c,a=h,r=f)}let o=e.angle;if(t.target=s&&!r?s.id:-1,s){const c=mt(e,s),l=s.id?2.1+s.id*.09:3.45,d=s.ice>0?0:Math.min(2.4,l*c*.14);let f=r?{x:2*e.x-s.x,z:2*e.z-s.z}:Bn(s,s.angle,d);if(!r&&c>1.4){let p=0;for(const h of this.snakes)!h.id||h.id>=e.id||h.ice>0||h.safe>0||this.bots[h.id].target!==s.id||mt(h,s)>8||p++;if(p){const h=p%2?1:-1,v=Math.min(2,Math.ceil(p/2)*1.1,(c-1.4)*.65);f=Bn(f,s.angle+h*Math.PI/2,v)}}o=Math.atan2(f.z-e.z,f.x-e.x),t.cd<=0&&e.safe<=0&&c<5&&(t.power===3&&c<3&&s.id&&s.ice<=0?(s.ice=1,this.frozenByBot.add(s),t.cd=4):t.power===2&&Math.cos(e.angle-Math.atan2(s.z-e.z,s.x-e.x))>.98?(this.shots.push({x:e.x,z:e.z,a:e.angle,owner:e,life:.4}),t.cd=3):(r||c>2&&t.power!==2&&t.power!==3)&&Math.cos(o-e.angle)>.8&&(t.dash=.65,t.cd=7))}else{let c=1/0;for(const l of this.food){if(l.wait>0)continue;const d=mt(e,l)*(l.kind===12?.35:l.kind>=4&&t.left<=0?.5:l.kind===3?.72:1);d<c&&(o=Math.atan2(l.z-e.z,l.x-e.x),c=d)}}for(const c of[0,.7,-.7,1.5,-1.5,Math.PI]){const l=Bn(e,o+c,1.25);if(Math.max(Math.abs(l.x),Math.abs(l.z))<mn-.3&&!ki.some(d=>mt(l,d)<1.13)&&!this.movers.some(d=>mt(l,d)<1.7)){e.goal=o+c;break}}}tick(e){if(!this.life||this.trailOver)return;const t=this.player;this.time+=e;for(const n of this.movers){const s=Math.sin(this.time*n.speed+n.phase)*n.range;n.x=n.bx+n.ax*s,n.z=n.bz+n.az*s}if(this.notice-=e,this.hit-=e,this.chain-=e,this.chain<=0&&(this.combo=0),this.timer-=e,this.timer<=0)if(this.event<0){if(this.event=Math.floor(this.rand()*6),this.timer=12,this.say(Sd[this.event]),this.event===4)for(const n of this.food)n.kind===12&&(n.wait=0)}else this.event=-1,this.timer=16;this.left-=e,this.left<=0&&(this.power=-1);for(const n of[this.cd,this.active])for(let s=0;s<n.length;s++)n[s]=Math.max(0,n[s]-e);for(const n of this.bots)n.cd-=e,n.dash-=e,n.left-=e,n.left<=0&&(n.power=-1);for(const n of this.snakes){const s=this.bots[n.id];if(n.safe-=e,n.meal+=e,n.ice-=e,n.ice<=0&&this.frozenByBot.delete(n),n.think-=e,n.ice>0)continue;n.id&&n.think<=0&&(this.steer(n),n.think=.18);const a=n.goal-n.angle,r=!n.id&&this.iceZones.some(l=>mt(n,l)<l.r)?.32:1,o=(n.id?4:8)*e*r;n.angle+=Os(Math.atan2(Math.sin(a),Math.cos(a)),-o,o);const c=n.id?(2.1+n.id*.09)*this.speedMul*(this.boss&&n.id===1?1.12:1)*(s.dash>0||s.power===4?1.35:1)*(this.event===2?1.5:1)*(this.mod===1?1.2:1):3.45*this.speedMul*(this.active[2]?1.85:1)*(this.power===4?1.55:1);if(n.radius+=((this.boss&&n.id===1?1.05:n.id?.46:.68+n.level*.06)*(n===t&&this.power===0?1.6:1)-n.radius)*e*6,Object.assign(n,Bn(n,n.angle,c*e)),n.id||this.power!==6)for(const l of ki){if(Math.abs(n.x-l.x)>2)continue;const d=.38+n.radius*.8;mt(n,l)<d&&Object.assign(n,Bn(l,Math.atan2(n.z-l.z,n.x-l.x),d))}n.x=Os(n.x,-mn,mn),n.z=Os(n.z,-mn,mn),n.follow();for(const l of this.movers){const d=.95+n.radius*.7;Math.abs(n.x-l.x)<2&&mt(n,l)<d&&Object.assign(n,Bn(l,Math.atan2(n.z-l.z,n.x-l.x),d))}if(n.portalCd-=e,this.portals.length&&n.portalCd<=0)for(let l=0;l<this.portals.length;l++){const d=this.portals[l];if(Math.abs(n.x-d.x)<2&&mt(n,d)<d.r+n.radius*.4){const f=this.portals[l^1],p=Bn(f,n.angle,1.6);n.x=Os(p.x,-mn,mn),n.z=Os(p.z,-mn,mn),n.portalCd=1.2,n.reset(),this.fx({x:d.x,z:d.z},d.color,700,"portal",!1),this.fx(n,f.color,700,"portal",!n.id);break}}}for(const n of this.food){if(n.wait>0){n.wait-=e,n.wait<=0&&n.kind!==12&&(Object.assign(n,this.spot(3)),n.kind<4&&(n.kind=this.candy()));continue}n.kind<4&&mt(n,t)<this.magnet&&Object.assign(n,Bn(n,Math.atan2(t.z-n.z,t.x-n.x),e*11));for(const s of this.snakes)if(!(s.id&&s.ice>0)&&Math.abs(s.x-n.x)<2&&mt(s,n)<s.radius+.15){this.eat(s,n);break}}for(const n of this.shots){Object.assign(n,Bn(n,n.a,15*e)),n.life-=e;const s=n.owner??t;for(const a of this.snakes)if(!this.friendly(s,a)&&a.safe<=0&&mt(a,n)<.83&&(a.id?this.bots[a.id].power:this.power)!==6){a.id?this.defeat(a,s):this.strong||this.hurt(),n.life=0;break}}this.shots=this.shots.filter(n=>n.life>0);for(const n of this.snakes)if(!(!n.id||this.bots[n.id].power===6))for(const s of this.snakes){if(n.safe>0)break;if(!(s.id<=n.id||s.safe>0||this.friendly(n,s)||this.bots[s.id].power===6))if(mt(n,s)<n.radius+s.radius){const a=this.strength(n)-this.strength(s)||n.eaten-s.eaten;a>0?this.defeat(s,n):a<0?this.defeat(n,s):(n.goal=Math.atan2(n.z-s.z,n.x-s.x),s.goal=n.goal+Math.PI,n.think=s.think=.4)}else s.path.some((a,r)=>r>5&&r<s.count&&mt(n,a)<.61)?this.defeat(n,s):n.path.some((a,r)=>r>5&&r<n.count&&mt(s,a)<.61)&&this.defeat(s,n)}if(this.power!==6)for(const n of this.snakes){if(!n.id||this.ally(n)||n.safe>0||this.bots[n.id].power===6)continue;if(mt(n,t)<n.radius+t.radius*.85||n.path.some((a,r)=>r<n.count&&mt(a,t)<t.radius*.8+.24))if(this.strong||n.ice>0&&!this.frozenByBot.has(n))this.defeat(n);else{if(n.ice>0)continue;t.safe<=0&&this.hurt()}else t.path.some((a,r)=>r>5&&r<t.count&&mt(n,a)<.68)&&this.defeat(n)}}hurt(){this.life--,this.player.safe=3,this.hit=.65,this.combo=0,this.power=-1,this.say("Hit! Shield · 3s"),this.fx(this.player,"#ff5155",145,"hurt",!0)}}const Md=1e3,yn=["Classic Mode","Time Rush","Team Battle","Endless","Daily Challenge","Race","Boss Run"],tc=[{desc:"Grow as long as you can!",goal:"Reach 1,000 points",reward:"Coins for every candy & KO"},{desc:"Eat as many as possible before time runs out!",goal:"60 seconds on the clock",reward:"Win bonus gems"},{desc:"Work with others to control the board!",goal:"Team totals decide the winner",reward:"Team victory bonus"},{desc:"Survive for as long as possible!",goal:"Endless survival",reward:"Rewards after 30 seconds"},{desc:"A unique challenge every day!",goal:"Today's seeded garden",reward:"Progresses Daily Quests"},{desc:"First snake to eat 25 candy wins!",goal:"First to 25 candy",reward:"Race victory bonus"},{desc:"Fight powerful bosses with special abilities!",goal:"Outgrow the boss snake",reward:"Boss victory bonus"}],Ed=(i,e=Cl())=>"forest6:"+(i===4?e:i===0?0:["","rush","teams","endless"][i]);function Fu(i){try{return Number(localStorage.getItem(Ed(i)))||0}catch{return 0}}function xr(i){const e=[0,0,0];for(const t of i.snakes)e[t.id%3]+=t.score;return e}function ku(i){const e=o=>document.getElementById(o),t=e("hub");function n(o,c){e("hubTitle").textContent=o,t.className=c,e("choices").replaceChildren(),t.open||t.showModal()}function s(o,c,l,d,f){const p=document.createElement("button");p.id=o,p.innerHTML=`<img alt="" src="/battle/${c}.webp"><strong>${l}</strong><small>${d}</small>`,p.onclick=f,e("choices").append(p)}function a(){n("Choose Mode","hall");const o=_=>_<=4?Fu(_):Math.max(0,...g.history.filter(m=>m.mode===_).map(m=>m.score)),c=document.createElement("section");c.className="hallPage",c.setAttribute("aria-label","Choose Mode");const l=[[150,128,180,218],[355,128,180,218],[560,128,180,218],[765,128,180,218],[265,430,180,260],[470,430,180,260],[675,430,180,260]],d=[];let f=5;const p=document.createElement("div");p.className="hallPanel",p.style.cssText="left:73.8%;top:13.8%;width:22.8%;height:79.7%";const h=document.createElement("button");h.type="button",h.id="hallPlay",h.className="hallPlay";const v=()=>{const _=tc[f];p.innerHTML=`<h3>${yn[f]}</h3><p class="desc">${_.desc}</p><div class="stat"><span>Best Score</span><b>${o(f).toLocaleString("en-US")}</b></div><div class="stat"><span>Goal</span><b class="sub">${_.goal}</b></div><div class="stat"><span>Reward</span><b class="sub">${_.reward}</b></div>`,p.append(h),h.textContent=`Play ${yn[f].replace(" Mode","")}`,h.setAttribute("aria-label",`Play ${yn[f]}`),d.forEach((m,u)=>m.classList.toggle("sel",u===f))};yn.forEach((_,m)=>{const u=document.createElement("button");u.type="button",u.id=`mode${m}`,u.className="hallCard";const[T,S,x,I]=l[m];u.style.cssText=`left:${T/13.76}%;top:${S/7.68}%;width:${x/13.76}%;height:${I/7.68}%`,u.setAttribute("aria-label",`Select ${_}. ${tc[m].desc} Best score ${o(m)}`),u.onclick=()=>{f=m,v()},d.push(u),c.append(u)}),h.onclick=()=>{t.close(),i(f)},v(),c.append(p),e("choices").append(c)}function r(){n("Quick Access","shortcuts");const o=[...[9,0,7,8,-1,12,4].map(c=>()=>{e("club").dispatchEvent(new CustomEvent("store",{detail:c}))}),()=>e("settings").click(),()=>{e("club").dispatchEvent(new CustomEvent("store",{detail:34}))},()=>{e("club").dispatchEvent(new CustomEvent("store",{detail:35}))}];[["Shop","Boosts & skins"],["Daily Rewards","Check in & claim"],["Achievements","Titles & goals"],["Local Rankings","Your best & history"],["Garden Benefits","Rewards hub"],["Mail","Daily gift"],["Quests","Daily & weekly"],["Settings","Sound & controls"],["My Garden","Plant & harvest"],["Decorate","Place decorations"]].forEach(([c,l],d)=>s("shortcut"+d,d<8?"quick"+d:"garden",c,l,()=>{t.close(),o[d]()}))}return e("dismiss").onclick=()=>t.close(),e("quick").onclick=r,e("benefits").onclick=()=>{t.close(),e("rewards").click()},a}let Mo=null;function Sr(i){const e=document.getElementById("confirmBox");e.open&&e.close(),Mo?.(i),Mo=null}function wd(i){const e=document.getElementById("confirmBox");document.getElementById("confirmTitle").textContent=i.title??"",document.getElementById("confirmItem").innerHTML=i.price?`${i.icon?`<span class="ci">${i.icon}</span>`:""}<span class="cp">${i.price}</span>`:"",document.getElementById("confirmMessage").textContent=i.message;const t=document.getElementById("confirmYes"),n=document.getElementById("confirmNo");return t.querySelector(".lb").textContent=i.confirmLabel??"OK",n.style.display=i.cancelLabel===null?"none":"",n.querySelector(".lb").textContent=i.cancelLabel??"Cancel",e.classList.toggle("noitem",!i.price),e.open||e.showModal(),new Promise(s=>{Mo=s})}function sr(i){return wd({cancelLabel:"Cancel",...i})}function Ut(i){return wd({...i,cancelLabel:null}).then(()=>{})}document.getElementById("confirmYes")?.addEventListener("click",()=>Sr(!0));document.getElementById("confirmNo")?.addEventListener("click",()=>Sr(!1));const Eo=document.getElementById("confirmBox");Eo?.addEventListener("cancel",i=>{i.preventDefault(),Sr(!1)});Eo?.addEventListener("click",i=>{i.target===Eo&&Sr(!1)});function Td(i,e,t){e===17&&(e=16);const n=document.createElement("section"),s=i.id==="club";n.className="gardenPage",n.setAttribute("aria-label",s?e===21?"Item Shop":"Garden Shop":i.querySelector("#pageName").textContent),n.style.setProperty("--image",`url('/garden${e}.png')`),i.append(n);function a(d,f,p,h,v,_="",m=0){const u=document.createElement(_?"button":"span");return u.style.cssText=`--x:${d};--y:${f};--w:${p};--h:${h}`,u.setAttribute("aria-label",v),_==="page"?u.dataset.page=String(m):_&&(u.dataset.action=_,u.dataset.i=String(m)),n.append(u),u}const r=d=>d.toLocaleString("en-US");function o(d,f,p,h,v,_,m=!1){const u=a(d,f,p,h,v);return(m||v!==_)&&(u.textContent=v,e===21&&f===53&&(u.style.fontSize=`${Math.min(31,p/(v.length*.64))/13.76}cqw`)),u}a(12,12,168,98,"Back",s?"page":"exit",-1);const c=d=>`${Ml[d]} ${tr(d)}`;if(e===21||e===22){a(1e3,17,364,95,"Earn Coins & Gems",s?"page":"store",10),e===21?(o(1049,53,88,37,r(g.coins),"1,250",!0).className="wallet",o(1261,53,64,37,r(g.gems),"120",!0).className="wallet"):(o(1024,44,126,49,r(g.coins),"1,250",!0).className="balance",o(1245,42,94,49,r(g.gems),"120",!0).className="balance"),e===21&&(a(205,140,289,545,"Skin Shop","skins").dataset.skins="");for(let d=0;d<6;d++){const f=d%3,p=Math.floor(d/3);if(e===21){const h=514+f*276,v=142+p*292,_=xo[d],m=a(h,v,265,287,`${_.name} · ${_.price} ${_.currency}`,"item",d);m.dataset.order=String(d);const u=[178,178,212,196,206,230][d],T=["Speed Boost","Magnet","Shield","Double Coins","Time Freeze","Lucky Star"][d],S=o(h+131-u/2,p?629:341,u,28,_.name,T);S.className="boostName",S.textContent&&(S.style.backgroundImage=`url(/garden-art/item${d}.png)`);const x=_.currency!==([3,5].includes(d)?"gems":"coins"),I=o(h+(x?15:60+f*2),p?681:395,x?108:60,28,x?`${_.currency==="coins"?"●":"◆"} ${_.price}`:String(_.price),["100","250","300","20","180","15"][d]);I.className="boostCost",I.textContent&&(I.style.backgroundImage=`url(/garden-art/cost${d}.png)`),g.queued&1<<d&&(m.disabled=!0,o(h+139,v+236,109,45,"Ready",""))}else if(e===22){const h=[1,2,3,4,5,7][d],v=g.owned.includes(h),_=679+f*223,m=139+p*305;a(_,m,211,300,`${nt[h]} · ${v?"Equip":c(h)}`,v?"equip":"unlock",h),o(_+32,m+194,147,38,v?"Owned":c(h),`${[300,500,500,100,200,800][d]} ${tr(h)}`),v&&o(_+32,m+240,147,44,g.skin===h?"Equipped":"Equip","")}}return}const l=(d,f,p,h,v,_)=>a(d,f,p,h,v,"tab",_);if(e===13){a(130,166,350,293,"Edit avatar","edit");const d=a(131,463,334,58,g.name,"edit");d.textContent=g.name,d.className="profileName";const f=Math.max(24,String(g.level).length*18);o(Math.max(330,342-f/2),520,f,38,String(g.level),"3",!0).className="profileLevel",o(240,558,300,44,`ID: ${g.playerId}`,"ID: 10012345",!0).className="numPlain",g.avatar&&(d.previousElementSibling.innerHTML=`<img alt="" src="/player/${g.avatar}.webp">`),l(505,115,394,332,"Skins",1),l(505,453,394,253,"Titles",2),l(930,115,420,593,"Battle Records",3),[g.runs,g.wins,g.best,g.candy,g.longest].forEach((p,h)=>o(956,205+h*100,368,82,r(p),["342","128","12,350","8,642","186"][h],!0).className="numRight")}if((e===14||e===20)&&(o(1024,44,126,49,r(g.coins),"1,250",!0),o(1245,42,94,49,r(g.gems),"120",!0)),e===14||e===19){const d=l(100,135,e===14?600:700,601,"Owned skins",5);g.skin&&(d.innerHTML=`<img alt="${nt[g.skin]}" src="/frames/skin${g.skin}.png">${nt[g.skin]}`);const f=g.owned.filter(h=>h>=4);if((e===14?[0,1,2,3,4,5]:[0,1,2,3].map(h=>g.owned.includes(h)?h:f.shift()??-1)).forEach((h,v)=>{if(h<0){const x=a(894+v%2*237,330+Math.floor(v/2)*286,128,52,`${nt[v]} locked`,"unlock",v);x.className="emptySlot",x.textContent="Locked";return}const _=g.owned.includes(h),m=h===g.skin&&!g.remaining,u=_?"equip":e===14&&h<3?"preview":"unlock",T=m?"Equipped":_?"Equip":u==="preview"?"Try":c(h),S=e===14?a(738+v%3*207,115+Math.floor(v/3)*314,204,309,`${nt[h]} ${T}`,u,h):a(842+v%2*237,128+Math.floor(v/2)*286,232,278,`${nt[h]} ${T}`,u,h);if(e===19&&(S.className="ownedCard",S.setAttribute("aria-pressed",String(m))),e===19&&h===v){if(m!==(v===0)){const x=a(894+v%2*237,330+Math.floor(v/2)*286,128,52,T);x.className=m?"equippedState":"equipState",x.textContent=T}}else e===14&&h===1&&_?o(992,367,107,40,T,""):(h!==v||m!==(v===0)||_!==(e===19||v===0))&&(S.innerHTML=`<img alt="" src="/frames/skin${h}.png">${nt[h]} · ${T}`);m&&(S.dataset.action="tab",S.dataset.i="5")}),e===14){const h=nt.findIndex((v,_)=>!g.owned.includes(_));h>=0?a(454,653,219,88,"Try skin","preview",h):l(454,653,219,88,"Owned skins",5).textContent="Owned skins"}e===19&&g.owned.length>4&&(a(845,699,455,50,"All owned skins","edit").textContent="All owned skins")}if(e===15){const d=a(90,155,460,525,En[g.title]);g.title&&(d.textContent=En[g.title]),g.goals.forEach(([f,p,h],v)=>{const _=v===g.title?"Equipped":f>=p?"Equip":"Locked",m=a(717,153+94*v,580,93,`${En[v]} ${h} ${_}`,"title",v);if(_!==["Equipped","Equip","Equip","Equip","Locked","Locked"][v]&&o(1090,175+94*v,173,55,_,""),v===2){const u=a(859,395,165,28,h);u.className="comboRequirement",h!=="Reach a 30× combo"&&(u.textContent=h.replace(/^Reach /,""))}if(v>=4){const u=a(793,v===4?604:702,256,22,h);u.className="goalMeter";const T=["128 / 200","12,350 / 20,000"][v-4],S=`${r(Math.min(f,p))} / ${r(p)}`;S===T?u.style.background="none":u.style.background=`url(/garden-art/fill${v-4}.png) left center / ${100*Math.min(f,p)/p}% 100% no-repeat,url(/garden-art/track${v-4}.png) center / 100% 100%`,S!==T&&(u.textContent=S)}m.disabled=_!=="Equip"})}if(e===16){[g.runs,g.wins,Math.round(g.wins*100/Math.max(1,g.runs))+"%",g.best,g.candy,g.longest,g.earned].forEach((_,m)=>{const u=typeof _=="number"?r(_):_;o(m<4?558+207*m:775,m<4?184:600+(m-4)*46,144,36,u,["342","128","37%","12,350","8,642","186","45,210"][m])});const d=a(545,301,775,216,"Recent matches");d.className="matches",d.tabIndex=0,d.setAttribute("role","list");const f=_=>`url(/garden-art/${_}.png) center/100% 100% no-repeat`;g.history.forEach((_,m)=>{const u=document.createElement("div"),T=_.result??(_.win?"WIN":_.mode===1||_.mode===2?"LOSS":"DONE"),S=`${yn[_.mode]} · ${r(_.score)} · ${T}`;u.setAttribute("aria-label",S),u.setAttribute("role","listitem");const x=m%4;u.style.background=f("record"+x);const I=document.createElement("span"),C=[0,1,2,0][x]===_.mode?x:[0,1,2].indexOf(_.mode);C>=0?I.style.background=f("mode"+C):I.textContent=yn[_.mode];const L=document.createElement("span");L.style.left=`${(x?418:419)/775*100}%`,L.style.width=`${105/775*100}%`;const F={0:0,1:0,2:0,3:0,4:1,5:0,6:2,7:3,8:1,9:3,",":0},M=r(_.score);if(M.length>6)L.style.left="49.8%",L.style.width="22%",L.textContent=M;else for(const U of M){const G=["01235,","0248,","0156,","0789,"][x].includes(U)?x:F[U],q=document.createElement("img");q.src=`/garden-art/digit${G}-${U}.png`,q.alt=U,L.append(q)}const E=document.createElement("span");E.setAttribute("aria-label",T),T==="DONE"?E.textContent=T:E.style.background=f("badge"+(_.win?x===2?0:x:2)),u.append(I,L,E),d.append(u)});for(let _=g.history.length;_<4;_++){const m=document.createElement("div");m.className="emptyLine",m.setAttribute("aria-label","No match yet"),m.setAttribute("role","listitem"),m.style.background=f("record"+_),m.textContent="No match yet",d.append(m)}const p=a(941,598,366,137,"Last seven days");p.className="runsChart";const h=Array.from({length:7},(_,m)=>{const u=new Date;return u.setDate(u.getDate()-6+m),{label:u.toLocaleDateString("en",{weekday:"short"}),runs:g.days[u.toDateString()]||0}}),v=Math.max(1,...h.map(_=>_.runs));h.forEach(({label:_,runs:m},u)=>{const T=document.createElement("div");T.setAttribute("aria-label",`${_}: ${m}`),T.style.setProperty("--height",`${(m?Math.max(3,Math.round(100*m/v)):0)/137*100}%`),T.style.left=`${53*u/366*100}%`,T.style.setProperty("--bar-x",`${[5,5,5,5,5,5,4][u]/46*100}%`),T.style.setProperty("--bar-width",`${[38,37,37,37,36,36,37][u]/46*100}%`),T.style.setProperty("--column",`url(/garden-art/column${u}.png)`);const S=[0,1,2,2,1,0,1][u];if(m&&S){const I=document.createElement("i");I.style.height=`${S/137*100}%`,I.style.backgroundImage=`url(/garden-art/rim${u}.png)`,T.append(I)}m&&m/v<.2&&T.style.setProperty("--cap",`url(/garden-art/cap${u}.png)`),T.style.setProperty("--stem",`url(/garden-art/stem${u}.png)`),T.style.setProperty("--art-height",`${[74,57,89,69,57,100,45][u]/13.76}cqw`);const x=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(_);if(T.style.setProperty("--day",`url(/garden-art/day${x}.png)`),!m){const I=document.createElement("span");I.className="zeroRuns",I.textContent="0",T.append(I)}p.append(T)})}if(e===18){const d=g.owned.includes(t);if(d||g.trial===t&&g.remaining>0){const _=o(640,187,99,44,d?"Owned":gd(g.remaining),"");_.className="trialClock",d&&(_.style.fontSize="1.65cqw")}const f=o(686,573,24,21,String(So),"60");f.setAttribute("aria-label",`Trial lasts ${So} seconds`),f.className="duration";const p=a(555,278,264,254,nt[t]);p.className="trialArt";const h=[1,2,3,5].includes(t)?`garden-art/actor${t}`:`frames/skin${t}`;if(p.innerHTML=`<img alt="${nt[t]}" src="/${h}.png">`,h.startsWith("garden-art/")&&p.insertAdjacentHTML("beforeend",`<img alt="" src="/garden-art/trial-light${t===1?"":t}.png">`),t!==1||d){const _=a(571,541,231,27,nt[t]);_.className="trialCaption",_.textContent=nt[t]+(d?"":" - Trial")}[1,2,5,3].forEach((_,m)=>a(396+m*150,625,149,142,nt[_],"select",_).setAttribute("aria-pressed",String(_===t))),a(1082,560,275,91,d?"Equip":"Equip trial now",d?"equip":"try",t);const v=a(1082,653,275,102,"Buy "+c(t),"unlock",t);d&&(v.textContent="Owned")}if(e===20){const d=g.owned.includes(t),f=a(636,124,609,374,`${nt[t]} ${c(t)}`,d?"equip":"buy",t);if(d||t!==4){const p=document.createElement("span");p.className="offerPatch",p.innerHTML=`<img alt="" src="/frames/skin${t}.png"><strong>${nt[t]}</strong><small>${d?"Owned":c(t)}</small><em>${d?"Equip":"Unlock Now"}</em>`,f.append(p)}[3,5,6,7].forEach((p,h)=>{const v=a(526+h*206,508,203,241,`${nt[p]} ${c(p)}`,"select",p);if(v.setAttribute("aria-pressed",String(p===t)),g.owned.includes(p)){const _=document.createElement("span");_.className="ownedBadge",_.textContent="Owned",v.append(_)}})}}const Tt=i=>document.getElementById(i),Vt=Tt("locker"),Ou=["Player Profile","Skins","Titles","Battle Records","Skin Trial","Equip Skin","Unlock Skins","Skin Offers"],Bu=["Profile","Skins","Titles","Records","Trial","Owned","Unlock","Offers"],Kn=i=>`<img src="/player/${i}.webp" alt="">`,Kt=(i,e,t=0,n=!1)=>`<button data-action="${i}" data-i="${t}" ${n?"disabled":""}>${e}</button>`;let ms=1,Rt=0;const nc=i=>`${Ml[i]} ${tr(i)}`;function Nr(i){return`<div class="sample" style="--tone:${nr[i]}">${Kn(i)}</div>`}function zu(){const i=Tt("homeName"),e=Tt("homeLevel"),t=Tt("homeCoins"),n=Tt("homeAvatar"),s=25*(g.level-1)**2;n.hidden=g.avatar===0,n.src=`/player/${g.avatar}.webp`,i.textContent=g.name,i.style.setProperty("--chars",String([...g.name].reduce((a,r)=>a+(r>"⺀"?1.8:1),0))),e.textContent=`Lv. ${g.level}`,e.style.setProperty("--chars",String(e.textContent.length)),Tt("homeXp").style.setProperty("--xp",`${(g.xp-s)/(25*g.level**2-s)*100}%`),t.textContent=g.coins.toLocaleString("en-US"),t.style.setProperty("--chars",String(t.textContent.length)),i.parentElement.setAttribute("aria-label",`Player Profile: ${g.name}, level ${g.level}`),t.parentElement.setAttribute("aria-label",`Coins and rewards: ${t.textContent} coins`)}function _i(){Tt("who").textContent=g.name,Tt("badgeTitle").textContent=`Lv.${g.level} · ${En[g.title]}`,Tt("avatar").innerHTML=Kn(g.avatar),zu(),Tt("trialTag").hidden=!g.remaining,Tt("trialTag").textContent=`${nt[g.trial]} · Trial ${gd(g.remaining)}`}function Yn(i=Rt){Rt=i,Vt.dataset.frame=String([13,14,15,16,18,19,20,22][Rt]),_i(),Tt("pageName").textContent=Ou[Rt],Tt("wallet").textContent=`● ${g.coins} coins   ◆ ${g.gems} gems`,Tt("tabs").innerHTML=Bu.map((s,a)=>Kt("tab",s,a,Rt===a)).join("");const e=Tt("sheet");e.dataset.page=String(Rt),e.scrollTop=0;const n=(s=>`<div class="metrics">${s.map((a,r)=>`<div><b>${a}</b>${["Games","Wins","Win Rate","Best","Candy","KOs","Combo","Coins earned"][r]}</div>`).join("")}</div>`)([g.runs,g.wins,Math.round(g.wins/Math.max(1,g.runs)*100)+"%",g.best,g.candy,g.kills,g.combo,g.earned]);if(Rt===0&&(e.innerHTML=`<div class="split"><aside>${Kn("portrait")}<b>Level ${g.level} · ${En[g.title]}</b><input id="nickname" aria-label="Player name" placeholder="Player name" maxlength="16">${Kt("name","Save Name")}</aside><article><h3>Choose Avatar</h3><div class="avatars">${nt.map((s,a)=>`<button data-action="avatar" data-i="${a}" aria-label="${s}" aria-pressed="${g.avatar===a}">${Kn(a)}</button>`).join("")}</div><h3>Career Stats</h3>${n}${Kt("tab","Battle Records",3)}</article></div>`,Tt("nickname").value=g.name,e.querySelector("aside img").setAttribute("src",`/player/${g.avatar}.webp`)),(Rt===1||Rt===5||Rt===7)&&(e.innerHTML=(Rt===5?`<div class="feature">${Kn("owned")}<div>Equipped: <strong>${nt[g.skin]}</strong><br>Change skins between runs.</div></div>`:"")+`<div class="catalog">${nt.map((s,a)=>{const r=g.owned.includes(a);return Rt===5&&!r?"":`<article>${Nr(a)}<strong>${s}</strong><small>${r?"Owned":nc(a)}</small>${r?Kt("equip",a===g.skin&&!g.remaining?"Equipped":"Equip",a,a===g.skin&&!g.remaining):Kt("preview","Try",a)+Kt("unlock","Unlock",a)}</article>`}).join("")}</div>`,Rt===1)){const s=e.firstElementChild,a=document.createElement("div");a.className="split",a.innerHTML=`<aside>${Nr(g.skin)}<strong>${nt[g.skin]}</strong>Equipped</aside>`,a.append(s),e.append(a),a.querySelector("aside").insertAdjacentHTML("beforeend",Kt("store","Item Shop",9)+Kt("store","Earn Coins & Gems",10))}if(Rt===2&&(e.innerHTML=`<div class="split"><aside>${Kn("title")}<strong>${En[g.title]}</strong>Active title</aside><article>${g.goals.map(([s,a,r],o)=>`<div class="goal"><div><b>${En[o]}</b><small>${r} · ${Math.min(s,a)} / ${a}</small><progress value="${s}" max="${a}"></progress></div>${Kt("title",o===g.title?"Equipped":s<a?"Locked":"Equip",o,s<a||o===g.title)}</div>`).join("")}</article></div>`),Rt===3){const s=Array.from({length:7},(r,o)=>{const c=new Date;return c.setDate(c.getDate()-6+o),{label:c.toLocaleDateString("en",{weekday:"short"}),n:g.days[c.toDateString()]||0}}),a=Math.max(1,...s.map(r=>r.n));e.innerHTML=`<div class="split"><aside>${Kn("records")}<b>Runs · Last 7 Days</b><div class="week">${s.map(r=>`<div>${r.n}<i style="height:${2+r.n/a*48}px"></i>${r.label}</div>`).join("")}</div></aside><article>${n}<h3>Recent Matches</h3>${g.history.map(r=>`<div class="goal"><div>${yn[r.mode]}<small>${new Date(r.at).toLocaleDateString("en")} · ${r.seconds}s · ${r.candy} candy</small></div><b>${r.score}</b>${r.result??(r.win?"WIN":r.mode===1||r.mode===2?"LOSS":"DONE")}</div>`).join("")||"Finish a run to see your first result."}</article></div>`}if(Rt===4||Rt===6){const s=Rt===4,a=ms,r=g.owned.includes(a),o=Ml[a],c=g[tr(a)];e.innerHTML=`<div class="split"><aside>${Kn(s?"trial":"unlock")}<strong>${s?`${So} seconds of play`:"Earn as you play"}</strong>${s?"Pause freezes the clock. Your equipped skin returns automatically.":"2 coins per candy · 10 per KO. Earn 1 gem per 20 candy in a run and 5 per timed win."}</aside><article>${Nr(a)}<h3>${nt[a]}</h3>${r?Kt("equip","Equip",a):s?Kt("try",g.trial===a?"Continue Trial":"Start Trial",a)+Kt("unlock","Unlock",a):`<p>${nc(a)} · ${c<o?`Need ${o-c} more`:"Ready to unlock"}</p>${Kt("buy","Unlock & Equip",a,c<o)}${Kt("preview","Try",a)}`}</article></div><div class="avatars">${nt.map((l,d)=>`<button data-action="select" data-i="${d}" aria-label="${l}" aria-pressed="${d===a}">${Kn(d)}</button>`).join("")}</div>`}Rt===7&&(e.querySelectorAll("aside > img,.feature img").forEach(s=>s.remove()),e.querySelectorAll("img").forEach(s=>{const a=Number(s.src.split("/").pop().split(".")[0]);s.src=`/frames/skin${a}.png`,s.alt=nt[a]})),Vt.querySelector(".gardenPage")?.remove(),Vt.querySelector(".artStage")?.remove(),Td(Vt,Number(Vt.dataset.frame),ms),Vt.open||Vt.showModal()}function $u(i){Tt("account").onclick=()=>Yn(0),Tt("wardrobe").onclick=()=>Yn(1),Tt("closeLocker").onclick=()=>Vt.close(),Vt.onclick=e=>{const t=e.target.closest("button[data-action]");if(!t||!Vt.contains(t))return;const n=Number(t.dataset.i);switch(t.dataset.action){case"exit":return Vt.close();case"edit":Vt.querySelector(".gardenPage")?.remove(),Vt.dataset.frame="0";return;case"store":Vt.close(),Tt("club").dispatchEvent(new CustomEvent("store",{detail:n}));return;case"tab":return n===6&&(ms=4),Yn(n);case"avatar":g.avatar=n;break;case"name":g.name=Tt("nickname").value.trim().slice(0,16)||"Player One";break;case"title":g.goals[n][0]>=g.goals[n][1]&&(g.title=n);break;case"select":ms=n;break;case"preview":return ms=n,Yn(4);case"unlock":return ms=n,Yn(6);case"try":g.trial!==n&&g.trySkin(n),Vt.close(),i();return;case"equip":return g.equip(n),Yn(5);case"buy":if(g.buy(n))return Yn(5);Ut({message:"Insufficient balance, already owned, or save failed. Nothing was charged."});break}g.save(),Yn()},_i()}const Gu=[0,2,4,5,7,9,11],wo=[0,2,4,7,9],ic=[0,3,5,7,10],Hu=[0,2,3,5,7,8,10],Vu=[0,2,3,5,7,8,11],Wu=[0,2,4,6,7,9,11],sc=[7,-1,5,-1,4,-1,5,-1,7,-1,9,-1,7,-1,4,-1,5,-1,4,-1,2,-1,4,-1,5,-1,4,-1,2,-1,-1,-1],Ur=[4,-1,-1,5,-1,4,-1,-1,2,-1,-1,4,-1,-1,2,-1,4,-1,-1,5,-1,7,-1,-1,5,-1,4,-1,2,-1,-1,-1],qu=[0,-1,-1,-1,1,-1,-1,-1,0,-1,-1,3,-1,-1,-1,-1,0,-1,-1,-1,1,-1,2,-1,3,-1,2,1,0,-1,-1,-1],ac=[4,-1,5,-1,7,-1,5,-1,4,-1,5,-1,7,-1,9,-1,10,-1,9,-1,7,-1,5,-1,4,-1,5,-1,4,-1,2,-1],Xu={home:{bpm:92,root:60,scale:wo,prog:[0,4,3,2],motif:Ur,lead:"triangle",leadGain:.2,cutoff:4200,bass:"triangle",bassGain:.17,bassMode:"quarter",padGain:.038,pluck:!0,sparkle:!0,pizz:!0},meadow:{bpm:116,root:55,scale:wo,prog:[0,3,4,2],motif:sc,lead:"triangle",leadGain:.13,cutoff:4200,bass:"triangle",bassGain:.2,bassMode:"quarter",padGain:.035,pluck:!0,sparkle:!0,pizz:!0},honey:{bpm:106,root:65,scale:Wu,prog:[0,1,4,5],motif:Ur,lead:"triangle",leadGain:.19,cutoff:4e3,bass:"triangle",bassGain:.18,bassMode:"quarter",padGain:.045,pluck:!0,sparkle:!0,pizz:!0},moon:{bpm:82,root:62,scale:ic,prog:[0,3,4,2],motif:Ur,lead:"sine",leadGain:.17,cutoff:3600,bass:"sine",bassGain:.15,bassMode:"half",padGain:.06,pluck:!0},frost:{bpm:122,root:64,scale:Hu,prog:[0,5,3,4],motif:sc,lead:"triangle",leadGain:.11,cutoff:4200,bass:"triangle",bassGain:.19,bassMode:"quarter",padGain:.035,echo:!0,pluck:!0},dusk:{bpm:110,root:57,scale:ic,prog:[0,0,4,3],motif:ac,lead:"sawtooth",leadGain:.07,cutoff:1500,bass:"triangle",bassGain:.24,bassMode:"drive",padGain:.05},race:{bpm:142,root:60,scale:Gu,prog:[0,4,5,3],motif:ac,lead:"square",leadGain:.11,cutoff:2200,bass:"triangle",bassGain:.24,bassMode:"drive",padGain:.05},boss:{bpm:134,root:52,scale:Vu,prog:[0,0,1,0],motif:qu,lead:"sawtooth",leadGain:.12,cutoff:1100,bass:"sawtooth",bassGain:.2,bassMode:"pulse",padGain:.04}};let it=null,Zs=null,Qs=0,To=0,Li=0,In=null,Ad=!0,Cd=!0,rc=!1,oi=0,ar=0;const Yu=i=>440*Math.pow(2,(i-69)/12),Ks=(i,e)=>i[(e%i.length+i.length)%i.length]+12*Math.floor(e/i.length);function Rl(){try{if(!it){const i=window.AudioContext||window.webkitAudioContext;if(!i)return null;it=new i,Zs=it.createGain(),Zs.gain.value=.55;const e=it.createDynamicsCompressor();e.threshold.value=-18,e.ratio.value=4,Zs.connect(e),e.connect(it.destination)}return it.state==="suspended"&&it.resume(),rc||(rc=!0,addEventListener("pointerdown",()=>{it&&it.state==="suspended"&&it.resume()},{passive:!0})),it}catch{return null}}function Wt(i,e,t,n,s,a){if(!it||!Zs)return;const r=it.createOscillator(),o=it.createGain();if(r.type=n,r.frequency.value=Yu(i),o.gain.setValueAtTime(0,e),o.gain.linearRampToValueAtTime(s,e+.012),o.gain.exponentialRampToValueAtTime(Math.max(.001,s*.35),e+Math.min(.09,t*.4)),o.gain.exponentialRampToValueAtTime(.001,e+t),a){const c=it.createBiquadFilter();c.type="lowpass",c.frequency.value=a,r.connect(c),c.connect(o)}else r.connect(o);o.connect(Zs),r.start(e),r.stop(e+t+.05)}function Bt(i,e,t,n=5200){Wt(i,e,.3,"triangle",t,n),Wt(i+12,e,.16,"sine",t*.32,n),Wt(i+19,e,.09,"sine",t*.09,n)}function ju(i,e){const t=In,n=Math.floor(i/16),s=t.prog[n%t.prog.length],a=t.root+Ks(t.scale,s),r=60/t.bpm/4;if(i%16===0)for(const d of[0,2,4])Wt(a+Ks(t.scale,s+d)-Ks(t.scale,s),e,r*16,"triangle",t.padGain,1800);const o=t.bassMode==="half"?i%16===0||i%16===8:t.bassMode==="quarter"?i%4===0:i%2===0,c=t.pizz&&(i%16===6||i%16===14);if(o||c){const d=t.bassMode==="drive"&&i%16===14?12:0,f=a-12+d+(c?7:0),p=t.bassGain*(c?.55:1);t.pizz?Wt(f,e,r*1.3,"triangle",p,1e3):Wt(f,e,r*(t.bassMode==="half"?7:1.8),t.bass,p,t.bass==="sawtooth"?700:void 0)}const l=t.motif[i%32];if(l>=0){const d=t.root+12+Ks(t.scale,l);t.pluck?Bt(d,e,t.leadGain*1.15,t.cutoff+1600):Wt(d,e,r*1.9,t.lead,t.leadGain,t.cutoff),t.sparkle&&Bt(d+12,e+r*.5,t.leadGain*.3,t.cutoff+2200),t.echo&&t.pluck?Bt(d+12,e+r*.75,t.leadGain*.35,t.cutoff+1800):t.echo&&Wt(d+12,e+r*.75,r*1.4,t.lead,t.leadGain*.4,t.cutoff)}}function Ku(){if(!it||!In||it.state!=="running")return;Li<it.currentTime-.25&&(Li=it.currentTime+.05);const i=60/In.bpm/4;for(;Li<it.currentTime+.14;)ju(To,Li),To++,Li+=i}function Rd(){Qs||(Qs=window.setInterval(Ku,40))}function Pd(){Qs&&(window.clearInterval(Qs),Qs=0)}function Ao(i){Ad=i,i?In&&Rl()&&it&&(Li=it.currentTime+.06,Rd()):Pd()}function rr(i){In=i?Xu[i]??null:null,To=0,In&&Ad?Rl()&&it&&(Li=it.currentTime+.06,Rd()):Pd()}function Co(i){Cd=i,i||(oi=0,ar=0)}function Ju(){oi=0,ar=0}function ei(){return Cd&&!!Rl()&&!!it}function Zu(i=0){if(!ei())return;const e=it.currentTime;oi=e-ar<1.6?Math.min(15,oi+1):0,ar=e;const t=In?In.root+12:72,n=In?In.scale:wo,s=Math.min(18,oi+Math.floor(Math.max(0,i)/4)),a=t+Ks(n,s),r=e+s*.004,o=.13+Math.min(.07,oi*.008+Math.max(0,i)*.001);Bt(a,r,o,5200),oi>=3&&Bt(a+12,r+.035,o*.45,6400),oi>=6&&Wt(a+7,r+.07,.16,"sine",o*.25,4200)}function Qu(){if(!ei())return;const i=it.currentTime+.01;[69,72,76].forEach((e,t)=>Bt(e,i+t*.055,.15,5200))}function eh(){if(!ei())return;const i=it.currentTime+.01;[72,76,79,84,88].forEach((e,t)=>Bt(e,i+t*.07,.16,5600)),Wt(96,i+.38,.25,"sine",.05,6e3)}function th(){if(!ei())return;const i=it.currentTime+.01;[72,79,84,91].forEach((e,t)=>Bt(e,i+t*.08,.15,5400))}function nh(){if(!ei())return;const i=it.currentTime+.01;Bt(76,i,.14,5200),Bt(88,i+.05,.1,6e3)}function ih(){if(!ei())return;const i=it.currentTime+.01;Bt(74,i,.12,4800),Bt(86,i+.06,.12,6e3)}function sh(i=!0){if(!ei())return;const e=it.currentTime+.01;i?[79,76,72].forEach((t,n)=>Bt(t,e+n*.06,.13,4800)):(Wt(55,e,.18,"triangle",.08,900),Wt(50,e+.07,.2,"triangle",.07,800))}function ah(){if(!ei())return;const i=it.currentTime+.01;Wt(50,i,.18,"sawtooth",.1,500),Wt(45,i+.05,.22,"triangle",.12,700)}function Ro(i){if(!ei())return;const e=it.currentTime+.02,t=i==="clear"?[[72,0],[76,.09],[79,.18],[84,.27],[79,.42],[84,.55]]:i==="clear3"?[[72,0],[76,.08],[79,.16],[84,.24],[88,.36],[84,.5],[91,.62]]:i==="reward"?[[79,0],[84,.07],[88,.14],[91,.21]]:i==="ach"?[[72,0],[79,.1],[84,.2],[88,.3]]:[[67,0],[64,.16],[60,.32],[55,.5]];for(const[n,s]of t)i==="over"?Wt(n,e+s,.3,"triangle",.18,2200):Bt(n,e+s,.17,5600);i==="clear3"&&(Bt(72,e+.62,.1,5e3),Bt(79,e+.62,.1,5e3))}const rh=()=>Object.keys(g.claims).filter(i=>i.startsWith("4:")).length,or=[{id:"first-run",icon:"🌱",name:"First Steps",desc:"Complete a run",test:()=>g.runs>=1},{id:"candy100",icon:"🍬",name:"Sweet Tooth",desc:"Collect 100 candy in total",test:()=>g.candy>=100},{id:"candy1000",icon:"🍭",name:"Candy Hoarder",desc:"Collect 1,000 candy in total",test:()=>g.candy>=1e3},{id:"combo30",icon:"🔥",name:"On Fire",desc:"Reach a 30× combo",test:()=>g.combo>=30},{id:"score20k",icon:"🏆",name:"High Scorer",desc:"Reach a best score of 20,000",test:()=>g.best>=2e4},{id:"wins10",icon:"⚔️",name:"Winner",desc:"Win 10 matches",test:()=>g.wins>=10},{id:"wins200",icon:"👑",name:"Champion",desc:"Win 200 matches",test:()=>g.wins>=200},{id:"kills50",icon:"💥",name:"Predator",desc:"Defeat 50 rival snakes",test:()=>g.kills>=50},{id:"earner",icon:"💰",name:"Earner",desc:"Earn 5,000 coins in total",test:()=>g.earned>=5e3},{id:"rich",icon:"🪙",name:"Riches",desc:"Hold 3,000 coins at once",test:()=>g.coins>=3e3},{id:"level5",icon:"⭐",name:"Rising Star",desc:"Reach Lv.5",test:()=>g.level>=5},{id:"trail1",icon:"🛤️",name:"Trailblazer",desc:"Clear your first trail level",test:()=>ct>=1},{id:"trail5",icon:"🌼",name:"Trail Walker",desc:"Clear 5 trail levels",test:()=>ct>=5},{id:"trail20",icon:"🌸",name:"Full Bloom",desc:"Clear all 20 trail levels",test:()=>ct>=20},{id:"stars30",icon:"★",name:"Star Collector",desc:"Earn 30 trail stars",test:()=>xt.reduce((i,e,t)=>i+Rn(t),0)>=30},{id:"skins4",icon:"🎨",name:"Stylish",desc:"Own 4 skins",test:()=>g.owned.length>=4},{id:"skins8",icon:"🌈",name:"Rainbow Wardrobe",desc:"Own all 8 skins",test:()=>g.owned.length>=8},{id:"daily5",icon:"📅",name:"Daily Regular",desc:"Claim 5 daily quests",test:()=>rh()>=5},{id:"sign7",icon:"🔥",name:"Week Streak",desc:"Reach a 7-day sign-in streak",test:()=>Number(g.claims.streak||0)>=7},{id:"race1",icon:"🏁",name:"Pole Position",desc:"Win a Race",test:()=>g.claims.race==="1"},{id:"boss1",icon:"🐉",name:"Dragonslayer",desc:"Defeat the Boss Snake",test:()=>g.claims.boss==="1"}];function ea(){return new Set(String(g.claims.ach||"").split(",").filter(Boolean))}let zn=null,oc=0;const Po=[];let Fr=!1;function Ld(){if(Fr||!Po.length)return;Fr=!0;const i=Po.shift();(!zn||!document.body.contains(zn))&&(zn=document.createElement("div"),zn.className="achToast",zn.setAttribute("role","status")),(document.querySelector("dialog[open]")??document.body).append(zn),zn.textContent="🏅 "+i,requestAnimationFrame(()=>zn?.classList.add("show")),window.clearTimeout(oc),oc=window.setTimeout(()=>{zn?.classList.remove("show"),window.setTimeout(()=>{Fr=!1,Ld()},300)},2600)}function Es(){const i=ea(),e=[];for(const t of or)!i.has(t.id)&&t.test()&&(i.add(t.id),e.push(t));if(!e.length)return e;g.claims.ach=[...i].join(","),g.awardXP(10*e.length),g.save();for(const t of e)Po.push(`${t.name} — ${t.desc}`);return Ro("ach"),Ld(),e}function kr(){const i=ea(),e=xt.reduce((t,n,s)=>t+Rn(s),0);return`<p>Achievements ${i.size}/${or.length} · Trail ★${e}/${xt.length*3} · Skins ${g.owned.length}/8 · Titles unlocked in Garden</p>`+or.map(t=>`<article><span>${t.icon} ${t.name}</span><small>${t.desc}</small><b>${i.has(t.id)?"✓ Done":"···"}</b></article>`).join("")}const Pl="180",oh=0,lc=1,lh=2,Dd=1,ch=2,jn=3,yi=0,Jt=1,Pn=2,pi=0,_s=1,cc=2,dc=3,uc=4,dh=5,Di=100,uh=101,hh=102,fh=103,ph=104,mh=200,gh=201,vh=202,_h=203,Lo=204,Do=205,yh=206,bh=207,xh=208,Sh=209,Mh=210,Eh=211,wh=212,Th=213,Ah=214,Io=0,No=1,Uo=2,ws=3,Fo=4,ko=5,Oo=6,Bo=7,Ll=0,Ch=1,Rh=2,mi=0,Ph=1,Lh=2,Dh=3,Ih=4,Nh=5,Uh=6,Fh=7,Id=300,Ts=301,As=302,zo=303,$o=304,Mr=306,Go=1e3,Ui=1001,Ho=1002,ln=1003,kh=1004,ba=1005,Nn=1006,Or=1007,Fi=1008,kn=1009,Nd=1010,Ud=1011,na=1012,Dl=1013,zi=1014,Un=1015,ca=1016,Il=1017,Nl=1018,ia=1020,Fd=35902,kd=35899,Od=1021,Bd=1022,wn=1023,sa=1026,aa=1027,Ul=1028,Fl=1029,zd=1030,kl=1031,Ol=1033,qa=33776,Xa=33777,Ya=33778,ja=33779,Vo=35840,Wo=35841,qo=35842,Xo=35843,Yo=36196,jo=37492,Ko=37496,Jo=37808,Zo=37809,Qo=37810,el=37811,tl=37812,nl=37813,il=37814,sl=37815,al=37816,rl=37817,ol=37818,ll=37819,cl=37820,dl=37821,ul=36492,hl=36494,fl=36495,pl=36283,ml=36284,gl=36285,vl=36286,Oh=3200,Bh=3201,Bl=0,zh=1,ci="",an="srgb",Cs="srgb-linear",lr="linear",ut="srgb",Yi=7680,hc=519,$h=512,Gh=513,Hh=514,$d=515,Vh=516,Wh=517,qh=518,Xh=519,_l=35044,fc="300 es",Fn=2e3,cr=2001;class Is{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const a=s.indexOf(t);a!==-1&&s.splice(a,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let a=0,r=s.length;a<r;a++)s[a].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Br=Math.PI/180,yl=180/Math.PI;function gi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ft[i&255]+Ft[i>>8&255]+Ft[i>>16&255]+Ft[i>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]).toLowerCase()}function Qe(i,e,t){return Math.max(e,Math.min(t,i))}function Yh(i,e){return(i%e+e)%e}function zr(i,e,t){return(1-t)*i+t*e}function Ln(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ht(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class We{constructor(e=0,t=0){We.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),a=this.x-e.x,r=this.y-e.y;return this.x=a*n-r*s+e.x,this.y=a*s+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class da{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,a,r,o){let c=n[s+0],l=n[s+1],d=n[s+2],f=n[s+3];const p=a[r+0],h=a[r+1],v=a[r+2],_=a[r+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=d,e[t+3]=f;return}if(o===1){e[t+0]=p,e[t+1]=h,e[t+2]=v,e[t+3]=_;return}if(f!==_||c!==p||l!==h||d!==v){let m=1-o;const u=c*p+l*h+d*v+f*_,T=u>=0?1:-1,S=1-u*u;if(S>Number.EPSILON){const I=Math.sqrt(S),C=Math.atan2(I,u*T);m=Math.sin(m*C)/I,o=Math.sin(o*C)/I}const x=o*T;if(c=c*m+p*x,l=l*m+h*x,d=d*m+v*x,f=f*m+_*x,m===1-o){const I=1/Math.sqrt(c*c+l*l+d*d+f*f);c*=I,l*=I,d*=I,f*=I}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,a,r){const o=n[s],c=n[s+1],l=n[s+2],d=n[s+3],f=a[r],p=a[r+1],h=a[r+2],v=a[r+3];return e[t]=o*v+d*f+c*h-l*p,e[t+1]=c*v+d*p+l*f-o*h,e[t+2]=l*v+d*h+o*p-c*f,e[t+3]=d*v-o*f-c*p-l*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,a=e._z,r=e._order,o=Math.cos,c=Math.sin,l=o(n/2),d=o(s/2),f=o(a/2),p=c(n/2),h=c(s/2),v=c(a/2);switch(r){case"XYZ":this._x=p*d*f+l*h*v,this._y=l*h*f-p*d*v,this._z=l*d*v+p*h*f,this._w=l*d*f-p*h*v;break;case"YXZ":this._x=p*d*f+l*h*v,this._y=l*h*f-p*d*v,this._z=l*d*v-p*h*f,this._w=l*d*f+p*h*v;break;case"ZXY":this._x=p*d*f-l*h*v,this._y=l*h*f+p*d*v,this._z=l*d*v+p*h*f,this._w=l*d*f-p*h*v;break;case"ZYX":this._x=p*d*f-l*h*v,this._y=l*h*f+p*d*v,this._z=l*d*v-p*h*f,this._w=l*d*f+p*h*v;break;case"YZX":this._x=p*d*f+l*h*v,this._y=l*h*f+p*d*v,this._z=l*d*v-p*h*f,this._w=l*d*f-p*h*v;break;case"XZY":this._x=p*d*f-l*h*v,this._y=l*h*f-p*d*v,this._z=l*d*v+p*h*f,this._w=l*d*f+p*h*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],a=t[8],r=t[1],o=t[5],c=t[9],l=t[2],d=t[6],f=t[10],p=n+o+f;if(p>0){const h=.5/Math.sqrt(p+1);this._w=.25/h,this._x=(d-c)*h,this._y=(a-l)*h,this._z=(r-s)*h}else if(n>o&&n>f){const h=2*Math.sqrt(1+n-o-f);this._w=(d-c)/h,this._x=.25*h,this._y=(s+r)/h,this._z=(a+l)/h}else if(o>f){const h=2*Math.sqrt(1+o-n-f);this._w=(a-l)/h,this._x=(s+r)/h,this._y=.25*h,this._z=(c+d)/h}else{const h=2*Math.sqrt(1+f-n-o);this._w=(r-s)/h,this._x=(a+l)/h,this._y=(c+d)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,a=e._z,r=e._w,o=t._x,c=t._y,l=t._z,d=t._w;return this._x=n*d+r*o+s*l-a*c,this._y=s*d+r*c+a*o-n*l,this._z=a*d+r*l+n*c-s*o,this._w=r*d-n*o-s*c-a*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,a=this._z,r=this._w;let o=r*e._w+n*e._x+s*e._y+a*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=s,this._z=a,this;const c=1-o*o;if(c<=Number.EPSILON){const h=1-t;return this._w=h*r+t*this._w,this._x=h*n+t*this._x,this._y=h*s+t*this._y,this._z=h*a+t*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,o),f=Math.sin((1-t)*d)/l,p=Math.sin(t*d)/l;return this._w=r*f+this._w*p,this._x=n*f+this._x*p,this._y=s*f+this._y*p,this._z=a*f+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class K{constructor(e=0,t=0,n=0){K.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*s,this.y=a[1]*t+a[4]*n+a[7]*s,this.z=a[2]*t+a[5]*n+a[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=e.elements,r=1/(a[3]*t+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*s+a[12])*r,this.y=(a[1]*t+a[5]*n+a[9]*s+a[13])*r,this.z=(a[2]*t+a[6]*n+a[10]*s+a[14])*r,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,a=e.x,r=e.y,o=e.z,c=e.w,l=2*(r*s-o*n),d=2*(o*t-a*s),f=2*(a*n-r*t);return this.x=t+c*l+r*f-o*d,this.y=n+c*d+o*l-a*f,this.z=s+c*f+a*d-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s,this.y=a[1]*t+a[5]*n+a[9]*s,this.z=a[2]*t+a[6]*n+a[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,a=e.z,r=t.x,o=t.y,c=t.z;return this.x=s*c-a*o,this.y=a*r-n*c,this.z=n*o-s*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $r.copy(this).projectOnVector(e),this.sub($r)}reflect(e){return this.sub($r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const $r=new K,pc=new da;class qe{constructor(e,t,n,s,a,r,o,c,l){qe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,c,l)}set(e,t,n,s,a,r,o,c,l){const d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=a,d[5]=c,d[6]=n,d[7]=r,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[3],c=n[6],l=n[1],d=n[4],f=n[7],p=n[2],h=n[5],v=n[8],_=s[0],m=s[3],u=s[6],T=s[1],S=s[4],x=s[7],I=s[2],C=s[5],L=s[8];return a[0]=r*_+o*T+c*I,a[3]=r*m+o*S+c*C,a[6]=r*u+o*x+c*L,a[1]=l*_+d*T+f*I,a[4]=l*m+d*S+f*C,a[7]=l*u+d*x+f*L,a[2]=p*_+h*T+v*I,a[5]=p*m+h*S+v*C,a[8]=p*u+h*x+v*L,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],c=e[6],l=e[7],d=e[8];return t*r*d-t*o*l-n*a*d+n*o*c+s*a*l-s*r*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],c=e[6],l=e[7],d=e[8],f=d*r-o*l,p=o*c-d*a,h=l*a-r*c,v=t*f+n*p+s*h;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/v;return e[0]=f*_,e[1]=(s*l-d*n)*_,e[2]=(o*n-s*r)*_,e[3]=p*_,e[4]=(d*t-s*c)*_,e[5]=(s*a-o*t)*_,e[6]=h*_,e[7]=(n*c-l*t)*_,e[8]=(r*t-n*a)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,a,r,o){const c=Math.cos(a),l=Math.sin(a);return this.set(n*c,n*l,-n*(c*r+l*o)+r+e,-s*l,s*c,-s*(-l*r+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Gr.makeScale(e,t)),this}rotate(e){return this.premultiply(Gr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Gr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Gr=new qe;function Gd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function dr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function jh(){const i=dr("canvas");return i.style.display="block",i}const mc={};function ra(i){i in mc||(mc[i]=!0,console.warn(i))}function Kh(i,e,t){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}const gc=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vc=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jh(){const i={enabled:!0,workingColorSpace:Cs,spaces:{},convert:function(s,a,r){return this.enabled===!1||a===r||!a||!r||(this.spaces[a].transfer===ut&&(s.r=Jn(s.r),s.g=Jn(s.g),s.b=Jn(s.b)),this.spaces[a].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[a].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ut&&(s.r=ys(s.r),s.g=ys(s.g),s.b=ys(s.b))),s},workingToColorSpace:function(s,a){return this.convert(s,this.workingColorSpace,a)},colorSpaceToWorking:function(s,a){return this.convert(s,a,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ci?lr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,a=this.workingColorSpace){return s.fromArray(this.spaces[a].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,a,r){return s.copy(this.spaces[a].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,a){return ra("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,a)},toWorkingColorSpace:function(s,a){return ra("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,a)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Cs]:{primaries:e,whitePoint:n,transfer:lr,toXYZ:gc,fromXYZ:vc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:an},outputColorSpaceConfig:{drawingBufferColorSpace:an}},[an]:{primaries:e,whitePoint:n,transfer:ut,toXYZ:gc,fromXYZ:vc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:an}}}),i}const lt=Jh();function Jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ys(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ji;class Zh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ji===void 0&&(ji=dr("canvas")),ji.width=e.width,ji.height=e.height;const s=ji.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ji}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=dr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),a=s.data;for(let r=0;r<a.length;r++)a[r]=Jn(a[r]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Jn(t[n]/255)*255):t[n]=Jn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Qh=0;class zl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=gi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?a.push(Hr(s[r].image)):a.push(Hr(s[r]))}else a=Hr(s);n.url=a}return t||(e.images[this.uuid]=n),n}}function Hr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Zh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ef=0;const Vr=new K;class zt extends Is{constructor(e=zt.DEFAULT_IMAGE,t=zt.DEFAULT_MAPPING,n=Ui,s=Ui,a=Nn,r=Fi,o=wn,c=kn,l=zt.DEFAULT_ANISOTROPY,d=ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ef++}),this.uuid=gi(),this.name="",this.source=new zl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Vr).x}get height(){return this.source.getSize(Vr).y}get depth(){return this.source.getSize(Vr).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Id)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Go:e.x=e.x-Math.floor(e.x);break;case Ui:e.x=e.x<0?0:1;break;case Ho:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Go:e.y=e.y-Math.floor(e.y);break;case Ui:e.y=e.y<0?0:1;break;case Ho:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}zt.DEFAULT_IMAGE=null;zt.DEFAULT_MAPPING=Id;zt.DEFAULT_ANISOTROPY=1;class St{constructor(e=0,t=0,n=0,s=1){St.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s+r[12]*a,this.y=r[1]*t+r[5]*n+r[9]*s+r[13]*a,this.z=r[2]*t+r[6]*n+r[10]*s+r[14]*a,this.w=r[3]*t+r[7]*n+r[11]*s+r[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,a;const c=e.elements,l=c[0],d=c[4],f=c[8],p=c[1],h=c[5],v=c[9],_=c[2],m=c[6],u=c[10];if(Math.abs(d-p)<.01&&Math.abs(f-_)<.01&&Math.abs(v-m)<.01){if(Math.abs(d+p)<.1&&Math.abs(f+_)<.1&&Math.abs(v+m)<.1&&Math.abs(l+h+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const S=(l+1)/2,x=(h+1)/2,I=(u+1)/2,C=(d+p)/4,L=(f+_)/4,F=(v+m)/4;return S>x&&S>I?S<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(S),s=C/n,a=L/n):x>I?x<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(x),n=C/s,a=F/s):I<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(I),n=L/a,s=F/a),this.set(n,s,a,t),this}let T=Math.sqrt((m-v)*(m-v)+(f-_)*(f-_)+(p-d)*(p-d));return Math.abs(T)<.001&&(T=1),this.x=(m-v)/T,this.y=(f-_)/T,this.z=(p-d)/T,this.w=Math.acos((l+h+u-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class tf extends Is{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Nn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new St(0,0,e,t),this.scissorTest=!1,this.viewport=new St(0,0,e,t);const s={width:e,height:t,depth:n.depth},a=new zt(s);this.textures=[];const r=n.count;for(let o=0;o<r;o++)this.textures[o]=a.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Nn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new zl(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class bi extends tf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Hd extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class nf extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Gi{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=a.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,bn):bn.fromBufferAttribute(a,r),bn.applyMatrix4(e.matrixWorld),this.expandByPoint(bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),xa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),xa.copy(n.boundingBox)),xa.applyMatrix4(e.matrixWorld),this.union(xa)}const s=e.children;for(let a=0,r=s.length;a<r;a++)this.expandByObject(s[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,bn),bn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Bs),Sa.subVectors(this.max,Bs),Ki.subVectors(e.a,Bs),Ji.subVectors(e.b,Bs),Zi.subVectors(e.c,Bs),ti.subVectors(Ji,Ki),ni.subVectors(Zi,Ji),Mi.subVectors(Ki,Zi);let t=[0,-ti.z,ti.y,0,-ni.z,ni.y,0,-Mi.z,Mi.y,ti.z,0,-ti.x,ni.z,0,-ni.x,Mi.z,0,-Mi.x,-ti.y,ti.x,0,-ni.y,ni.x,0,-Mi.y,Mi.x,0];return!Wr(t,Ki,Ji,Zi,Sa)||(t=[1,0,0,0,1,0,0,0,1],!Wr(t,Ki,Ji,Zi,Sa))?!1:(Ma.crossVectors(ti,ni),t=[Ma.x,Ma.y,Ma.z],Wr(t,Ki,Ji,Zi,Sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const $n=[new K,new K,new K,new K,new K,new K,new K,new K],bn=new K,xa=new Gi,Ki=new K,Ji=new K,Zi=new K,ti=new K,ni=new K,Mi=new K,Bs=new K,Sa=new K,Ma=new K,Ei=new K;function Wr(i,e,t,n,s){for(let a=0,r=i.length-3;a<=r;a+=3){Ei.fromArray(i,a);const o=s.x*Math.abs(Ei.x)+s.y*Math.abs(Ei.y)+s.z*Math.abs(Ei.z),c=e.dot(Ei),l=t.dot(Ei),d=n.dot(Ei);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>o)return!1}return!0}const sf=new Gi,zs=new K,qr=new K;class ua{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):sf.setFromPoints(e).getCenter(n);let s=0;for(let a=0,r=e.length;a<r;a++)s=Math.max(s,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;zs.subVectors(e,this.center);const t=zs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(zs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(qr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(zs.copy(e.center).add(qr)),this.expandByPoint(zs.copy(e.center).sub(qr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Gn=new K,Xr=new K,Ea=new K,ii=new K,Yr=new K,wa=new K,jr=new K;class af{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Gn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gn.copy(this.origin).addScaledVector(this.direction,t),Gn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Xr.copy(e).add(t).multiplyScalar(.5),Ea.copy(t).sub(e).normalize(),ii.copy(this.origin).sub(Xr);const a=e.distanceTo(t)*.5,r=-this.direction.dot(Ea),o=ii.dot(this.direction),c=-ii.dot(Ea),l=ii.lengthSq(),d=Math.abs(1-r*r);let f,p,h,v;if(d>0)if(f=r*c-o,p=r*o-c,v=a*d,f>=0)if(p>=-v)if(p<=v){const _=1/d;f*=_,p*=_,h=f*(f+r*p+2*o)+p*(r*f+p+2*c)+l}else p=a,f=Math.max(0,-(r*p+o)),h=-f*f+p*(p+2*c)+l;else p=-a,f=Math.max(0,-(r*p+o)),h=-f*f+p*(p+2*c)+l;else p<=-v?(f=Math.max(0,-(-r*a+o)),p=f>0?-a:Math.min(Math.max(-a,-c),a),h=-f*f+p*(p+2*c)+l):p<=v?(f=0,p=Math.min(Math.max(-a,-c),a),h=p*(p+2*c)+l):(f=Math.max(0,-(r*a+o)),p=f>0?a:Math.min(Math.max(-a,-c),a),h=-f*f+p*(p+2*c)+l);else p=r>0?-a:a,f=Math.max(0,-(r*p+o)),h=-f*f+p*(p+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Xr).addScaledVector(Ea,p),h}intersectSphere(e,t){Gn.subVectors(e.center,this.origin);const n=Gn.dot(this.direction),s=Gn.dot(Gn)-n*n,a=e.radius*e.radius;if(s>a)return null;const r=Math.sqrt(a-s),o=n-r,c=n+r;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,a,r,o,c;const l=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,p=this.origin;return l>=0?(n=(e.min.x-p.x)*l,s=(e.max.x-p.x)*l):(n=(e.max.x-p.x)*l,s=(e.min.x-p.x)*l),d>=0?(a=(e.min.y-p.y)*d,r=(e.max.y-p.y)*d):(a=(e.max.y-p.y)*d,r=(e.min.y-p.y)*d),n>r||a>s||((a>n||isNaN(n))&&(n=a),(r<s||isNaN(s))&&(s=r),f>=0?(o=(e.min.z-p.z)*f,c=(e.max.z-p.z)*f):(o=(e.max.z-p.z)*f,c=(e.min.z-p.z)*f),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Gn)!==null}intersectTriangle(e,t,n,s,a){Yr.subVectors(t,e),wa.subVectors(n,e),jr.crossVectors(Yr,wa);let r=this.direction.dot(jr),o;if(r>0){if(s)return null;o=1}else if(r<0)o=-1,r=-r;else return null;ii.subVectors(this.origin,e);const c=o*this.direction.dot(wa.crossVectors(ii,wa));if(c<0)return null;const l=o*this.direction.dot(Yr.cross(ii));if(l<0||c+l>r)return null;const d=-o*ii.dot(jr);return d<0?null:this.at(d/r,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class vt{constructor(e,t,n,s,a,r,o,c,l,d,f,p,h,v,_,m){vt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,c,l,d,f,p,h,v,_,m)}set(e,t,n,s,a,r,o,c,l,d,f,p,h,v,_,m){const u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=a,u[5]=r,u[9]=o,u[13]=c,u[2]=l,u[6]=d,u[10]=f,u[14]=p,u[3]=h,u[7]=v,u[11]=_,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new vt().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Qi.setFromMatrixColumn(e,0).length(),a=1/Qi.setFromMatrixColumn(e,1).length(),r=1/Qi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,a=e.z,r=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),d=Math.cos(a),f=Math.sin(a);if(e.order==="XYZ"){const p=r*d,h=r*f,v=o*d,_=o*f;t[0]=c*d,t[4]=-c*f,t[8]=l,t[1]=h+v*l,t[5]=p-_*l,t[9]=-o*c,t[2]=_-p*l,t[6]=v+h*l,t[10]=r*c}else if(e.order==="YXZ"){const p=c*d,h=c*f,v=l*d,_=l*f;t[0]=p+_*o,t[4]=v*o-h,t[8]=r*l,t[1]=r*f,t[5]=r*d,t[9]=-o,t[2]=h*o-v,t[6]=_+p*o,t[10]=r*c}else if(e.order==="ZXY"){const p=c*d,h=c*f,v=l*d,_=l*f;t[0]=p-_*o,t[4]=-r*f,t[8]=v+h*o,t[1]=h+v*o,t[5]=r*d,t[9]=_-p*o,t[2]=-r*l,t[6]=o,t[10]=r*c}else if(e.order==="ZYX"){const p=r*d,h=r*f,v=o*d,_=o*f;t[0]=c*d,t[4]=v*l-h,t[8]=p*l+_,t[1]=c*f,t[5]=_*l+p,t[9]=h*l-v,t[2]=-l,t[6]=o*c,t[10]=r*c}else if(e.order==="YZX"){const p=r*c,h=r*l,v=o*c,_=o*l;t[0]=c*d,t[4]=_-p*f,t[8]=v*f+h,t[1]=f,t[5]=r*d,t[9]=-o*d,t[2]=-l*d,t[6]=h*f+v,t[10]=p-_*f}else if(e.order==="XZY"){const p=r*c,h=r*l,v=o*c,_=o*l;t[0]=c*d,t[4]=-f,t[8]=l*d,t[1]=p*f+_,t[5]=r*d,t[9]=h*f-v,t[2]=v*f-h,t[6]=o*d,t[10]=_*f+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rf,e,of)}lookAt(e,t,n){const s=this.elements;return tn.subVectors(e,t),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),si.crossVectors(n,tn),si.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),si.crossVectors(n,tn)),si.normalize(),Ta.crossVectors(tn,si),s[0]=si.x,s[4]=Ta.x,s[8]=tn.x,s[1]=si.y,s[5]=Ta.y,s[9]=tn.y,s[2]=si.z,s[6]=Ta.z,s[10]=tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[4],c=n[8],l=n[12],d=n[1],f=n[5],p=n[9],h=n[13],v=n[2],_=n[6],m=n[10],u=n[14],T=n[3],S=n[7],x=n[11],I=n[15],C=s[0],L=s[4],F=s[8],M=s[12],E=s[1],U=s[5],G=s[9],q=s[13],ee=s[2],ue=s[6],le=s[10],xe=s[14],oe=s[3],Ee=s[7],Te=s[11],Ne=s[15];return a[0]=r*C+o*E+c*ee+l*oe,a[4]=r*L+o*U+c*ue+l*Ee,a[8]=r*F+o*G+c*le+l*Te,a[12]=r*M+o*q+c*xe+l*Ne,a[1]=d*C+f*E+p*ee+h*oe,a[5]=d*L+f*U+p*ue+h*Ee,a[9]=d*F+f*G+p*le+h*Te,a[13]=d*M+f*q+p*xe+h*Ne,a[2]=v*C+_*E+m*ee+u*oe,a[6]=v*L+_*U+m*ue+u*Ee,a[10]=v*F+_*G+m*le+u*Te,a[14]=v*M+_*q+m*xe+u*Ne,a[3]=T*C+S*E+x*ee+I*oe,a[7]=T*L+S*U+x*ue+I*Ee,a[11]=T*F+S*G+x*le+I*Te,a[15]=T*M+S*q+x*xe+I*Ne,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],a=e[12],r=e[1],o=e[5],c=e[9],l=e[13],d=e[2],f=e[6],p=e[10],h=e[14],v=e[3],_=e[7],m=e[11],u=e[15];return v*(+a*c*f-s*l*f-a*o*p+n*l*p+s*o*h-n*c*h)+_*(+t*c*h-t*l*p+a*r*p-s*r*h+s*l*d-a*c*d)+m*(+t*l*f-t*o*h-a*r*f+n*r*h+a*o*d-n*l*d)+u*(-s*o*d-t*c*f+t*o*p+s*r*f-n*r*p+n*c*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],c=e[6],l=e[7],d=e[8],f=e[9],p=e[10],h=e[11],v=e[12],_=e[13],m=e[14],u=e[15],T=f*m*l-_*p*l+_*c*h-o*m*h-f*c*u+o*p*u,S=v*p*l-d*m*l-v*c*h+r*m*h+d*c*u-r*p*u,x=d*_*l-v*f*l+v*o*h-r*_*h-d*o*u+r*f*u,I=v*f*c-d*_*c-v*o*p+r*_*p+d*o*m-r*f*m,C=t*T+n*S+s*x+a*I;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const L=1/C;return e[0]=T*L,e[1]=(_*p*a-f*m*a-_*s*h+n*m*h+f*s*u-n*p*u)*L,e[2]=(o*m*a-_*c*a+_*s*l-n*m*l-o*s*u+n*c*u)*L,e[3]=(f*c*a-o*p*a-f*s*l+n*p*l+o*s*h-n*c*h)*L,e[4]=S*L,e[5]=(d*m*a-v*p*a+v*s*h-t*m*h-d*s*u+t*p*u)*L,e[6]=(v*c*a-r*m*a-v*s*l+t*m*l+r*s*u-t*c*u)*L,e[7]=(r*p*a-d*c*a+d*s*l-t*p*l-r*s*h+t*c*h)*L,e[8]=x*L,e[9]=(v*f*a-d*_*a-v*n*h+t*_*h+d*n*u-t*f*u)*L,e[10]=(r*_*a-v*o*a+v*n*l-t*_*l-r*n*u+t*o*u)*L,e[11]=(d*o*a-r*f*a-d*n*l+t*f*l+r*n*h-t*o*h)*L,e[12]=I*L,e[13]=(d*_*s-v*f*s+v*n*p-t*_*p-d*n*m+t*f*m)*L,e[14]=(v*o*s-r*_*s-v*n*c+t*_*c+r*n*m-t*o*m)*L,e[15]=(r*f*s-d*o*s+d*n*c-t*f*c-r*n*p+t*o*p)*L,this}scale(e){const t=this.elements,n=e.x,s=e.y,a=e.z;return t[0]*=n,t[4]*=s,t[8]*=a,t[1]*=n,t[5]*=s,t[9]*=a,t[2]*=n,t[6]*=s,t[10]*=a,t[3]*=n,t[7]*=s,t[11]*=a,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),a=1-n,r=e.x,o=e.y,c=e.z,l=a*r,d=a*o;return this.set(l*r+n,l*o-s*c,l*c+s*o,0,l*o+s*c,d*o+n,d*c-s*r,0,l*c-s*o,d*c+s*r,a*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,a,r){return this.set(1,n,a,0,e,1,r,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,a=t._x,r=t._y,o=t._z,c=t._w,l=a+a,d=r+r,f=o+o,p=a*l,h=a*d,v=a*f,_=r*d,m=r*f,u=o*f,T=c*l,S=c*d,x=c*f,I=n.x,C=n.y,L=n.z;return s[0]=(1-(_+u))*I,s[1]=(h+x)*I,s[2]=(v-S)*I,s[3]=0,s[4]=(h-x)*C,s[5]=(1-(p+u))*C,s[6]=(m+T)*C,s[7]=0,s[8]=(v+S)*L,s[9]=(m-T)*L,s[10]=(1-(p+_))*L,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let a=Qi.set(s[0],s[1],s[2]).length();const r=Qi.set(s[4],s[5],s[6]).length(),o=Qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(a=-a),e.x=s[12],e.y=s[13],e.z=s[14],xn.copy(this);const l=1/a,d=1/r,f=1/o;return xn.elements[0]*=l,xn.elements[1]*=l,xn.elements[2]*=l,xn.elements[4]*=d,xn.elements[5]*=d,xn.elements[6]*=d,xn.elements[8]*=f,xn.elements[9]*=f,xn.elements[10]*=f,t.setFromRotationMatrix(xn),n.x=a,n.y=r,n.z=o,this}makePerspective(e,t,n,s,a,r,o=Fn,c=!1){const l=this.elements,d=2*a/(t-e),f=2*a/(n-s),p=(t+e)/(t-e),h=(n+s)/(n-s);let v,_;if(c)v=a/(r-a),_=r*a/(r-a);else if(o===Fn)v=-(r+a)/(r-a),_=-2*r*a/(r-a);else if(o===cr)v=-r/(r-a),_=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=f,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,a,r,o=Fn,c=!1){const l=this.elements,d=2/(t-e),f=2/(n-s),p=-(t+e)/(t-e),h=-(n+s)/(n-s);let v,_;if(c)v=1/(r-a),_=r/(r-a);else if(o===Fn)v=-2/(r-a),_=-(r+a)/(r-a);else if(o===cr)v=-1/(r-a),_=-a/(r-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=0,l[12]=p,l[1]=0,l[5]=f,l[9]=0,l[13]=h,l[2]=0,l[6]=0,l[10]=v,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Qi=new K,xn=new vt,rf=new K(0,0,0),of=new K(1,1,1),si=new K,Ta=new K,tn=new K,_c=new vt,yc=new da;class Tn{constructor(e=0,t=0,n=0,s=Tn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,a=s[0],r=s[4],o=s[8],c=s[1],l=s[5],d=s[9],f=s[2],p=s[6],h=s[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,h),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,h),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,a),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-f,h),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,a));break;case"ZYX":this._y=Math.asin(-Qe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(p,h),this._z=Math.atan2(c,a)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Qe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-f,a)):(this._x=0,this._y=Math.atan2(o,h));break;case"XZY":this._z=Math.asin(-Qe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-d,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _c.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_c,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yc.setFromEuler(this),this.setFromQuaternion(yc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Tn.DEFAULT_ORDER="XYZ";class Vd{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let lf=0;const bc=new K,es=new da,Hn=new vt,Aa=new K,$s=new K,cf=new K,df=new da,xc=new K(1,0,0),Sc=new K(0,1,0),Mc=new K(0,0,1),Ec={type:"added"},uf={type:"removed"},ts={type:"childadded",child:null},Kr={type:"childremoved",child:null};class Lt extends Is{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lf++}),this.uuid=gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Lt.DEFAULT_UP.clone();const e=new K,t=new Tn,n=new da,s=new K(1,1,1);function a(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new vt},normalMatrix:{value:new qe}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=Lt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Vd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.multiply(es),this}rotateOnWorldAxis(e,t){return es.setFromAxisAngle(e,t),this.quaternion.premultiply(es),this}rotateX(e){return this.rotateOnAxis(xc,e)}rotateY(e){return this.rotateOnAxis(Sc,e)}rotateZ(e){return this.rotateOnAxis(Mc,e)}translateOnAxis(e,t){return bc.copy(e).applyQuaternion(this.quaternion),this.position.add(bc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xc,e)}translateY(e){return this.translateOnAxis(Sc,e)}translateZ(e){return this.translateOnAxis(Mc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Aa.copy(e):Aa.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),$s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt($s,Aa,this.up):Hn.lookAt(Aa,$s,this.up),this.quaternion.setFromRotationMatrix(Hn),s&&(Hn.extractRotation(s.matrixWorld),es.setFromRotationMatrix(Hn),this.quaternion.premultiply(es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ec),ts.child=e,this.dispatchEvent(ts),ts.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(uf),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ec),ts.child=e,this.dispatchEvent(ts),ts.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($s,e,cf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($s,df,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function a(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const f=c[l];a(e.shapes,f)}else a(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(a(e.materials,this.material[c]));s.material=o}else s.material=a(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];s.animations.push(a(e.animations,c))}}if(t){const o=r(e.geometries),c=r(e.materials),l=r(e.textures),d=r(e.images),f=r(e.shapes),p=r(e.skeletons),h=r(e.animations),v=r(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),d.length>0&&(n.images=d),f.length>0&&(n.shapes=f),p.length>0&&(n.skeletons=p),h.length>0&&(n.animations=h),v.length>0&&(n.nodes=v)}return n.object=s,n;function r(o){const c=[];for(const l in o){const d=o[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Lt.DEFAULT_UP=new K(0,1,0);Lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Sn=new K,Vn=new K,Jr=new K,Wn=new K,ns=new K,is=new K,wc=new K,Zr=new K,Qr=new K,eo=new K,to=new St,no=new St,io=new St;class vn{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Sn.subVectors(e,t),s.cross(Sn);const a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(e,t,n,s,a){Sn.subVectors(s,t),Vn.subVectors(n,t),Jr.subVectors(e,t);const r=Sn.dot(Sn),o=Sn.dot(Vn),c=Sn.dot(Jr),l=Vn.dot(Vn),d=Vn.dot(Jr),f=r*l-o*o;if(f===0)return a.set(0,0,0),null;const p=1/f,h=(l*c-o*d)*p,v=(r*d-o*c)*p;return a.set(1-h-v,v,h)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Wn)===null?!1:Wn.x>=0&&Wn.y>=0&&Wn.x+Wn.y<=1}static getInterpolation(e,t,n,s,a,r,o,c){return this.getBarycoord(e,t,n,s,Wn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(a,Wn.x),c.addScaledVector(r,Wn.y),c.addScaledVector(o,Wn.z),c)}static getInterpolatedAttribute(e,t,n,s,a,r){return to.setScalar(0),no.setScalar(0),io.setScalar(0),to.fromBufferAttribute(e,t),no.fromBufferAttribute(e,n),io.fromBufferAttribute(e,s),r.setScalar(0),r.addScaledVector(to,a.x),r.addScaledVector(no,a.y),r.addScaledVector(io,a.z),r}static isFrontFacing(e,t,n,s){return Sn.subVectors(n,t),Vn.subVectors(e,t),Sn.cross(Vn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Sn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),Sn.cross(Vn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return vn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return vn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,a){return vn.getInterpolation(e,this.a,this.b,this.c,t,n,s,a)}containsPoint(e){return vn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return vn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,a=this.c;let r,o;ns.subVectors(s,n),is.subVectors(a,n),Zr.subVectors(e,n);const c=ns.dot(Zr),l=is.dot(Zr);if(c<=0&&l<=0)return t.copy(n);Qr.subVectors(e,s);const d=ns.dot(Qr),f=is.dot(Qr);if(d>=0&&f<=d)return t.copy(s);const p=c*f-d*l;if(p<=0&&c>=0&&d<=0)return r=c/(c-d),t.copy(n).addScaledVector(ns,r);eo.subVectors(e,a);const h=ns.dot(eo),v=is.dot(eo);if(v>=0&&h<=v)return t.copy(a);const _=h*l-c*v;if(_<=0&&l>=0&&v<=0)return o=l/(l-v),t.copy(n).addScaledVector(is,o);const m=d*v-h*f;if(m<=0&&f-d>=0&&h-v>=0)return wc.subVectors(a,s),o=(f-d)/(f-d+(h-v)),t.copy(s).addScaledVector(wc,o);const u=1/(m+_+p);return r=_*u,o=p*u,t.copy(n).addScaledVector(ns,r).addScaledVector(is,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Wd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},Ca={h:0,s:0,l:0};function so(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Xe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=an){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,lt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=lt.workingColorSpace){return this.r=e,this.g=t,this.b=n,lt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=lt.workingColorSpace){if(e=Yh(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+t):n+t-n*t,r=2*n-a;this.r=so(r,a,e+1/3),this.g=so(r,a,e),this.b=so(r,a,e-1/3)}return lt.colorSpaceToWorking(this,s),this}setStyle(e,t=an){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let a;const r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const a=s[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=an){const n=Wd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Jn(e.r),this.g=Jn(e.g),this.b=Jn(e.b),this}copyLinearToSRGB(e){return this.r=ys(e.r),this.g=ys(e.g),this.b=ys(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=an){return lt.workingToColorSpace(kt.copy(this),e),Math.round(Qe(kt.r*255,0,255))*65536+Math.round(Qe(kt.g*255,0,255))*256+Math.round(Qe(kt.b*255,0,255))}getHexString(e=an){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=lt.workingColorSpace){lt.workingToColorSpace(kt.copy(this),t);const n=kt.r,s=kt.g,a=kt.b,r=Math.max(n,s,a),o=Math.min(n,s,a);let c,l;const d=(o+r)/2;if(o===r)c=0,l=0;else{const f=r-o;switch(l=d<=.5?f/(r+o):f/(2-r-o),r){case n:c=(s-a)/f+(s<a?6:0);break;case s:c=(a-n)/f+2;break;case a:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=lt.workingColorSpace){return lt.workingToColorSpace(kt.copy(this),t),e.r=kt.r,e.g=kt.g,e.b=kt.b,e}getStyle(e=an){lt.workingToColorSpace(kt.copy(this),e);const t=kt.r,n=kt.g,s=kt.b;return e!==an?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ai),this.setHSL(ai.h+e,ai.s+t,ai.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ai),e.getHSL(Ca);const n=zr(ai.h,Ca.h,t),s=zr(ai.s,Ca.s,t),a=zr(ai.l,Ca.l,t);return this.setHSL(n,s,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*s,this.g=a[1]*t+a[4]*n+a[7]*s,this.b=a[2]*t+a[5]*n+a[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const kt=new Xe;Xe.NAMES=Wd;let hf=0;class Hi extends Is{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=gi(),this.name="",this.type="Material",this.blending=_s,this.side=yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Lo,this.blendDst=Do,this.blendEquation=Di,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xe(0,0,0),this.blendAlpha=0,this.depthFunc=ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yi,this.stencilZFail=Yi,this.stencilZPass=Yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==_s&&(n.blending=this.blending),this.side!==yi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Lo&&(n.blendSrc=this.blendSrc),this.blendDst!==Do&&(n.blendDst=this.blendDst),this.blendEquation!==Di&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ws&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Yi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Yi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Yi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){const r=[];for(const o in a){const c=a[o];delete c.metadata,r.push(c)}return r}if(t){const a=s(e.textures),r=s(e.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class An extends Hi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.combine=Ll,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ct=new K,Ra=new We;let ff=0;class cn{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ff++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=_l,this.updateRanges=[],this.gpuType=Un,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ra.fromBufferAttribute(this,t),Ra.applyMatrix3(e),this.setXY(t,Ra.x,Ra.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ct.fromBufferAttribute(this,t),Ct.applyMatrix3(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ct.fromBufferAttribute(this,t),Ct.applyMatrix4(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ct.fromBufferAttribute(this,t),Ct.applyNormalMatrix(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ct.fromBufferAttribute(this,t),Ct.transformDirection(e),this.setXYZ(t,Ct.x,Ct.y,Ct.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ht(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ln(t,this.array)),t}setX(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ln(t,this.array)),t}setY(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ln(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ln(t,this.array)),t}setW(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array),a=ht(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==_l&&(e.usage=this.usage),e}}class qd extends cn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Xd extends cn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Mt extends cn{constructor(e,t,n){super(new Float32Array(e),t,n)}}let pf=0;const fn=new vt,ao=new Lt,ss=new K,nn=new Gi,Gs=new Gi,Nt=new K;class Zt extends Is{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pf++}),this.uuid=gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Gd(e)?Xd:qd)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new qe().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return fn.makeRotationFromQuaternion(e),this.applyMatrix4(fn),this}rotateX(e){return fn.makeRotationX(e),this.applyMatrix4(fn),this}rotateY(e){return fn.makeRotationY(e),this.applyMatrix4(fn),this}rotateZ(e){return fn.makeRotationZ(e),this.applyMatrix4(fn),this}translate(e,t,n){return fn.makeTranslation(e,t,n),this.applyMatrix4(fn),this}scale(e,t,n){return fn.makeScale(e,t,n),this.applyMatrix4(fn),this}lookAt(e){return ao.lookAt(e),ao.updateMatrix(),this.applyMatrix4(ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,a=e.length;s<a;s++){const r=e[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Mt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const a=e[s];t.setXYZ(s,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const a=t[n];nn.setFromBufferAttribute(a),this.morphTargetsRelative?(Nt.addVectors(this.boundingBox.min,nn.min),this.boundingBox.expandByPoint(Nt),Nt.addVectors(this.boundingBox.max,nn.max),this.boundingBox.expandByPoint(Nt)):(this.boundingBox.expandByPoint(nn.min),this.boundingBox.expandByPoint(nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ua);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new K,1/0);return}if(e){const n=this.boundingSphere.center;if(nn.setFromBufferAttribute(e),t)for(let a=0,r=t.length;a<r;a++){const o=t[a];Gs.setFromBufferAttribute(o),this.morphTargetsRelative?(Nt.addVectors(nn.min,Gs.min),nn.expandByPoint(Nt),Nt.addVectors(nn.max,Gs.max),nn.expandByPoint(Nt)):(nn.expandByPoint(Gs.min),nn.expandByPoint(Gs.max))}nn.getCenter(n);let s=0;for(let a=0,r=e.count;a<r;a++)Nt.fromBufferAttribute(e,a),s=Math.max(s,n.distanceToSquared(Nt));if(t)for(let a=0,r=t.length;a<r;a++){const o=t[a],c=this.morphTargetsRelative;for(let l=0,d=o.count;l<d;l++)Nt.fromBufferAttribute(o,l),c&&(ss.fromBufferAttribute(e,l),Nt.add(ss)),s=Math.max(s,n.distanceToSquared(Nt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new cn(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),o=[],c=[];for(let F=0;F<n.count;F++)o[F]=new K,c[F]=new K;const l=new K,d=new K,f=new K,p=new We,h=new We,v=new We,_=new K,m=new K;function u(F,M,E){l.fromBufferAttribute(n,F),d.fromBufferAttribute(n,M),f.fromBufferAttribute(n,E),p.fromBufferAttribute(a,F),h.fromBufferAttribute(a,M),v.fromBufferAttribute(a,E),d.sub(l),f.sub(l),h.sub(p),v.sub(p);const U=1/(h.x*v.y-v.x*h.y);isFinite(U)&&(_.copy(d).multiplyScalar(v.y).addScaledVector(f,-h.y).multiplyScalar(U),m.copy(f).multiplyScalar(h.x).addScaledVector(d,-v.x).multiplyScalar(U),o[F].add(_),o[M].add(_),o[E].add(_),c[F].add(m),c[M].add(m),c[E].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let F=0,M=T.length;F<M;++F){const E=T[F],U=E.start,G=E.count;for(let q=U,ee=U+G;q<ee;q+=3)u(e.getX(q+0),e.getX(q+1),e.getX(q+2))}const S=new K,x=new K,I=new K,C=new K;function L(F){I.fromBufferAttribute(s,F),C.copy(I);const M=o[F];S.copy(M),S.sub(I.multiplyScalar(I.dot(M))).normalize(),x.crossVectors(C,M);const U=x.dot(c[F])<0?-1:1;r.setXYZW(F,S.x,S.y,S.z,U)}for(let F=0,M=T.length;F<M;++F){const E=T[F],U=E.start,G=E.count;for(let q=U,ee=U+G;q<ee;q+=3)L(e.getX(q+0)),L(e.getX(q+1)),L(e.getX(q+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new cn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,h=n.count;p<h;p++)n.setXYZ(p,0,0,0);const s=new K,a=new K,r=new K,o=new K,c=new K,l=new K,d=new K,f=new K;if(e)for(let p=0,h=e.count;p<h;p+=3){const v=e.getX(p+0),_=e.getX(p+1),m=e.getX(p+2);s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,_),r.fromBufferAttribute(t,m),d.subVectors(r,a),f.subVectors(s,a),d.cross(f),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),o.add(d),c.add(d),l.add(d),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let p=0,h=t.count;p<h;p+=3)s.fromBufferAttribute(t,p+0),a.fromBufferAttribute(t,p+1),r.fromBufferAttribute(t,p+2),d.subVectors(r,a),f.subVectors(s,a),d.cross(f),n.setXYZ(p+0,d.x,d.y,d.z),n.setXYZ(p+1,d.x,d.y,d.z),n.setXYZ(p+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Nt.fromBufferAttribute(e,t),Nt.normalize(),e.setXYZ(t,Nt.x,Nt.y,Nt.z)}toNonIndexed(){function e(o,c){const l=o.array,d=o.itemSize,f=o.normalized,p=new l.constructor(c.length*d);let h=0,v=0;for(let _=0,m=c.length;_<m;_++){o.isInterleavedBufferAttribute?h=c[_]*o.data.stride+o.offset:h=c[_]*d;for(let u=0;u<d;u++)p[v++]=l[h++]}return new cn(p,d,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Zt,n=this.index.array,s=this.attributes;for(const o in s){const c=s[o],l=e(c,n);t.setAttribute(o,l)}const a=this.morphAttributes;for(const o in a){const c=[],l=a[o];for(let d=0,f=l.length;d<f;d++){const p=l[d],h=e(p,n);c.push(h)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,c=r.length;o<c;o++){const l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let a=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let f=0,p=l.length;f<p;f++){const h=l[f];d.push(h.toJSON(e.data))}d.length>0&&(s[c]=d,a=!0)}a&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(t))}const a=e.morphAttributes;for(const l in a){const d=[],f=a[l];for(let p=0,h=f.length;p<h;p++)d.push(f[p].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let l=0,d=r.length;l<d;l++){const f=r[l];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Tc=new vt,wi=new af,Pa=new ua,Ac=new K,La=new K,Da=new K,Ia=new K,ro=new K,Na=new K,Cc=new K,Ua=new K;class wt extends Lt{constructor(e=new Zt,t=new An){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,a=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(a&&o){Na.set(0,0,0);for(let c=0,l=a.length;c<l;c++){const d=o[c],f=a[c];d!==0&&(ro.fromBufferAttribute(f,e),r?Na.addScaledVector(ro,d):Na.addScaledVector(ro.sub(t),d))}t.add(Na)}return t}raycast(e,t){const n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pa.copy(n.boundingSphere),Pa.applyMatrix4(a),wi.copy(e.ray).recast(e.near),!(Pa.containsPoint(wi.origin)===!1&&(wi.intersectSphere(Pa,Ac)===null||wi.origin.distanceToSquared(Ac)>(e.far-e.near)**2))&&(Tc.copy(a).invert(),wi.copy(e.ray).applyMatrix4(Tc),!(n.boundingBox!==null&&wi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,wi)))}_computeIntersections(e,t,n){let s;const a=this.geometry,r=this.material,o=a.index,c=a.attributes.position,l=a.attributes.uv,d=a.attributes.uv1,f=a.attributes.normal,p=a.groups,h=a.drawRange;if(o!==null)if(Array.isArray(r))for(let v=0,_=p.length;v<_;v++){const m=p[v],u=r[m.materialIndex],T=Math.max(m.start,h.start),S=Math.min(o.count,Math.min(m.start+m.count,h.start+h.count));for(let x=T,I=S;x<I;x+=3){const C=o.getX(x),L=o.getX(x+1),F=o.getX(x+2);s=Fa(this,u,e,n,l,d,f,C,L,F),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const v=Math.max(0,h.start),_=Math.min(o.count,h.start+h.count);for(let m=v,u=_;m<u;m+=3){const T=o.getX(m),S=o.getX(m+1),x=o.getX(m+2);s=Fa(this,r,e,n,l,d,f,T,S,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(r))for(let v=0,_=p.length;v<_;v++){const m=p[v],u=r[m.materialIndex],T=Math.max(m.start,h.start),S=Math.min(c.count,Math.min(m.start+m.count,h.start+h.count));for(let x=T,I=S;x<I;x+=3){const C=x,L=x+1,F=x+2;s=Fa(this,u,e,n,l,d,f,C,L,F),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const v=Math.max(0,h.start),_=Math.min(c.count,h.start+h.count);for(let m=v,u=_;m<u;m+=3){const T=m,S=m+1,x=m+2;s=Fa(this,r,e,n,l,d,f,T,S,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function mf(i,e,t,n,s,a,r,o){let c;if(e.side===Jt?c=n.intersectTriangle(r,a,s,!0,o):c=n.intersectTriangle(s,a,r,e.side===yi,o),c===null)return null;Ua.copy(o),Ua.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Ua);return l<t.near||l>t.far?null:{distance:l,point:Ua.clone(),object:i}}function Fa(i,e,t,n,s,a,r,o,c,l){i.getVertexPosition(o,La),i.getVertexPosition(c,Da),i.getVertexPosition(l,Ia);const d=mf(i,e,t,n,La,Da,Ia,Cc);if(d){const f=new K;vn.getBarycoord(Cc,La,Da,Ia,f),s&&(d.uv=vn.getInterpolatedAttribute(s,o,c,l,f,new We)),a&&(d.uv1=vn.getInterpolatedAttribute(a,o,c,l,f,new We)),r&&(d.normal=vn.getInterpolatedAttribute(r,o,c,l,f,new K),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const p={a:o,b:c,c:l,normal:new K,materialIndex:0};vn.getNormal(La,Da,Ia,p.normal),d.face=p,d.barycoord=f}return d}class Ns extends Zt{constructor(e=1,t=1,n=1,s=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:a,depthSegments:r};const o=this;s=Math.floor(s),a=Math.floor(a),r=Math.floor(r);const c=[],l=[],d=[],f=[];let p=0,h=0;v("z","y","x",-1,-1,n,t,e,r,a,0),v("z","y","x",1,-1,n,t,-e,r,a,1),v("x","z","y",1,1,e,n,t,s,r,2),v("x","z","y",1,-1,e,n,-t,s,r,3),v("x","y","z",1,-1,e,t,n,s,a,4),v("x","y","z",-1,-1,e,t,-n,s,a,5),this.setIndex(c),this.setAttribute("position",new Mt(l,3)),this.setAttribute("normal",new Mt(d,3)),this.setAttribute("uv",new Mt(f,2));function v(_,m,u,T,S,x,I,C,L,F,M){const E=x/L,U=I/F,G=x/2,q=I/2,ee=C/2,ue=L+1,le=F+1;let xe=0,oe=0;const Ee=new K;for(let Te=0;Te<le;Te++){const Ne=Te*U-q;for(let je=0;je<ue;je++){const st=je*E-G;Ee[_]=st*T,Ee[m]=Ne*S,Ee[u]=ee,l.push(Ee.x,Ee.y,Ee.z),Ee[_]=0,Ee[m]=0,Ee[u]=C>0?1:-1,d.push(Ee.x,Ee.y,Ee.z),f.push(je/L),f.push(1-Te/F),xe+=1}}for(let Te=0;Te<F;Te++)for(let Ne=0;Ne<L;Ne++){const je=p+Ne+ue*Te,st=p+Ne+ue*(Te+1),at=p+(Ne+1)+ue*(Te+1),rt=p+(Ne+1)+ue*Te;c.push(je,st,rt),c.push(st,at,rt),oe+=6}o.addGroup(h,oe,M),h+=oe,p+=xe}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ns(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Rs(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ht(i){const e={};for(let t=0;t<i.length;t++){const n=Rs(i[t]);for(const s in n)e[s]=n[s]}return e}function gf(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Yd(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:lt.workingColorSpace}const vf={clone:Rs,merge:Ht};var _f=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qn extends Hi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_f,this.fragmentShader=yf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Rs(e.uniforms),this.uniformsGroups=gf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?t.uniforms[s]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[s]={type:"m4",value:r.toArray()}:t.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class jd extends Lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=Fn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ri=new K,Rc=new We,Pc=new We;class Mn extends jd{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=yl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Br*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yl*2*Math.atan(Math.tan(Br*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ri.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ri.x,ri.y).multiplyScalar(-e/ri.z),ri.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ri.x,ri.y).multiplyScalar(-e/ri.z)}getViewSize(e,t){return this.getViewBounds(e,Rc,Pc),t.subVectors(Pc,Rc)}setViewOffset(e,t,n,s,a,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Br*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,a=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;a+=r.offsetX*s/c,t-=r.offsetY*n/l,s*=r.width/c,n*=r.height/l}const o=this.filmOffset;o!==0&&(a+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const as=-90,rs=1;class bf extends Lt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Mn(as,rs,e,t);s.layers=this.layers,this.add(s);const a=new Mn(as,rs,e,t);a.layers=this.layers,this.add(a);const r=new Mn(as,rs,e,t);r.layers=this.layers,this.add(r);const o=new Mn(as,rs,e,t);o.layers=this.layers,this.add(o);const c=new Mn(as,rs,e,t);c.layers=this.layers,this.add(c);const l=new Mn(as,rs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,a,r,o,c]=t;for(const l of t)this.remove(l);if(e===Fn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===cr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,c,l,d]=this.children,f=e.getRenderTarget(),p=e.getActiveCubeFace(),h=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,a),e.setRenderTarget(n,1,s),e.render(t,r),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(f,p,h),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}}class Kd extends zt{constructor(e=[],t=Ts,n,s,a,r,o,c,l,d){super(e,t,n,s,a,r,o,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class xf extends bi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Kd(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ns(5,5,5),a=new Qn({name:"CubemapFromEquirect",uniforms:Rs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Jt,blending:pi});a.uniforms.tEquirect.value=t;const r=new wt(s,a),o=t.minFilter;return t.minFilter===Fi&&(t.minFilter=Nn),new bf(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const a=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,s);e.setRenderTarget(a)}}class ui extends Lt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Sf={type:"move"};class oo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,a=null,r=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){r=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,n),u=this._getHandJoint(l,_);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}const d=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],p=d.position.distanceTo(f.position),h=.02,v=.005;l.inputState.pinching&&p>h+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&p<=h-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(c.matrix.fromArray(a.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,a.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(a.linearVelocity)):c.hasLinearVelocity=!1,a.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(a.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Sf)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=a!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Lc extends Lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Tn,this.environmentIntensity=1,this.environmentRotation=new Tn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Mf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=_l,this.updateRanges=[],this.version=0,this.uuid=gi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,a=this.stride;s<a;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Gt=new K;class ur{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyMatrix4(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyNormalMatrix(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.transformDirection(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ht(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Ln(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Ln(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Ln(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Ln(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array),a=ht(a,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=a,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return new cn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new ur(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class $l extends Hi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Xe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let os;const Hs=new K,ls=new K,cs=new K,ds=new We,Vs=new We,Jd=new vt,ka=new K,Ws=new K,Oa=new K,Dc=new We,lo=new We,Ic=new We;class Zd extends Lt{constructor(e=new $l){if(super(),this.isSprite=!0,this.type="Sprite",os===void 0){os=new Zt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Mf(t,5);os.setIndex([0,1,2,0,2,3]),os.setAttribute("position",new ur(n,3,0,!1)),os.setAttribute("uv",new ur(n,2,3,!1))}this.geometry=os,this.material=e,this.center=new We(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ls.setFromMatrixScale(this.matrixWorld),Jd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),cs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ls.multiplyScalar(-cs.z);const n=this.material.rotation;let s,a;n!==0&&(a=Math.cos(n),s=Math.sin(n));const r=this.center;Ba(ka.set(-.5,-.5,0),cs,r,ls,s,a),Ba(Ws.set(.5,-.5,0),cs,r,ls,s,a),Ba(Oa.set(.5,.5,0),cs,r,ls,s,a),Dc.set(0,0),lo.set(1,0),Ic.set(1,1);let o=e.ray.intersectTriangle(ka,Ws,Oa,!1,Hs);if(o===null&&(Ba(Ws.set(-.5,.5,0),cs,r,ls,s,a),lo.set(0,1),o=e.ray.intersectTriangle(ka,Oa,Ws,!1,Hs),o===null))return;const c=e.ray.origin.distanceTo(Hs);c<e.near||c>e.far||t.push({distance:c,point:Hs.clone(),uv:vn.getInterpolation(Hs,ka,Ws,Oa,Dc,lo,Ic,new We),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Ba(i,e,t,n,s,a){ds.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Vs.x=a*ds.x-s*ds.y,Vs.y=s*ds.x+a*ds.y):Vs.copy(ds),i.copy(e),i.x+=Vs.x,i.y+=Vs.y,i.applyMatrix4(Jd)}class Ef extends zt{constructor(e=null,t=1,n=1,s,a,r,o,c,l=ln,d=ln,f,p){super(null,r,o,c,l,d,s,a,f,p),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Nc extends cn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const us=new vt,Uc=new vt,za=[],Fc=new Gi,wf=new vt,qs=new wt,Xs=new ua;class Tf extends wt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Nc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,wf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Gi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,us),Fc.copy(e.boundingBox).applyMatrix4(us),this.boundingBox.union(Fc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ua),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,us),Xs.copy(e.boundingSphere).applyMatrix4(us),this.boundingSphere.union(Xs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,a=n.length+1,r=e*a+1;for(let o=0;o<n.length;o++)n[o]=s[r+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(qs.geometry=this.geometry,qs.material=this.material,qs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xs.copy(this.boundingSphere),Xs.applyMatrix4(n),e.ray.intersectsSphere(Xs)!==!1))for(let a=0;a<s;a++){this.getMatrixAt(a,us),Uc.multiplyMatrices(n,us),qs.matrixWorld=Uc,qs.raycast(e,za);for(let r=0,o=za.length;r<o;r++){const c=za[r];c.instanceId=a,c.object=this,t.push(c)}za.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Nc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ef(new Float32Array(s*this.count),s,this.count,Ul,Un));const a=this.morphTexture.source.data.data;let r=0;for(let l=0;l<n.length;l++)r+=n[l];const o=this.geometry.morphTargetsRelative?1:1-r,c=s*e;a[c]=o,a.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const co=new K,Af=new K,Cf=new qe;class Ri{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=co.subVectors(n,t).cross(Af.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(co),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Cf.getNormalMatrix(e),s=this.coplanarPoint(co).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ti=new ua,Rf=new We(.5,.5),$a=new K;class Gl{constructor(e=new Ri,t=new Ri,n=new Ri,s=new Ri,a=new Ri,r=new Ri){this.planes=[e,t,n,s,a,r]}set(e,t,n,s,a,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(a),o[5].copy(r),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Fn,n=!1){const s=this.planes,a=e.elements,r=a[0],o=a[1],c=a[2],l=a[3],d=a[4],f=a[5],p=a[6],h=a[7],v=a[8],_=a[9],m=a[10],u=a[11],T=a[12],S=a[13],x=a[14],I=a[15];if(s[0].setComponents(l-r,h-d,u-v,I-T).normalize(),s[1].setComponents(l+r,h+d,u+v,I+T).normalize(),s[2].setComponents(l+o,h+f,u+_,I+S).normalize(),s[3].setComponents(l-o,h-f,u-_,I-S).normalize(),n)s[4].setComponents(c,p,m,x).normalize(),s[5].setComponents(l-c,h-p,u-m,I-x).normalize();else if(s[4].setComponents(l-c,h-p,u-m,I-x).normalize(),t===Fn)s[5].setComponents(l+c,h+p,u+m,I+x).normalize();else if(t===cr)s[5].setComponents(c,p,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(e){Ti.center.set(0,0,0);const t=Rf.distanceTo(e.center);return Ti.radius=.7071067811865476+t,Ti.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if($a.x=s.normal.x>0?e.max.x:e.min.x,$a.y=s.normal.y>0?e.max.y:e.min.y,$a.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint($a)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Pf extends zt{constructor(e,t,n,s,a,r,o,c,l){super(e,t,n,s,a,r,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Qd extends zt{constructor(e,t,n=zi,s,a,r,o=ln,c=ln,l,d=sa,f=1){if(d!==sa&&d!==aa)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const p={width:e,height:t,depth:f};super(p,s,a,r,o,c,d,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new zl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class eu extends zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class hr extends Zt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const a=[],r=[],o=[],c=[],l=new K,d=new We;r.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,p=3;f<=t;f++,p+=3){const h=n+f/t*s;l.x=e*Math.cos(h),l.y=e*Math.sin(h),r.push(l.x,l.y,l.z),o.push(0,0,1),d.x=(r[p]/e+1)/2,d.y=(r[p+1]/e+1)/2,c.push(d.x,d.y)}for(let f=1;f<=t;f++)a.push(f,f+1,0);this.setIndex(a),this.setAttribute("position",new Mt(r,3)),this.setAttribute("normal",new Mt(o,3)),this.setAttribute("uv",new Mt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new hr(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Er extends Zt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const a=[],r=[];o(s),l(n),d(),this.setAttribute("position",new Mt(a,3)),this.setAttribute("normal",new Mt(a.slice(),3)),this.setAttribute("uv",new Mt(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(T){const S=new K,x=new K,I=new K;for(let C=0;C<t.length;C+=3)h(t[C+0],S),h(t[C+1],x),h(t[C+2],I),c(S,x,I,T)}function c(T,S,x,I){const C=I+1,L=[];for(let F=0;F<=C;F++){L[F]=[];const M=T.clone().lerp(x,F/C),E=S.clone().lerp(x,F/C),U=C-F;for(let G=0;G<=U;G++)G===0&&F===C?L[F][G]=M:L[F][G]=M.clone().lerp(E,G/U)}for(let F=0;F<C;F++)for(let M=0;M<2*(C-F)-1;M++){const E=Math.floor(M/2);M%2===0?(p(L[F][E+1]),p(L[F+1][E]),p(L[F][E])):(p(L[F][E+1]),p(L[F+1][E+1]),p(L[F+1][E]))}}function l(T){const S=new K;for(let x=0;x<a.length;x+=3)S.x=a[x+0],S.y=a[x+1],S.z=a[x+2],S.normalize().multiplyScalar(T),a[x+0]=S.x,a[x+1]=S.y,a[x+2]=S.z}function d(){const T=new K;for(let S=0;S<a.length;S+=3){T.x=a[S+0],T.y=a[S+1],T.z=a[S+2];const x=m(T)/2/Math.PI+.5,I=u(T)/Math.PI+.5;r.push(x,1-I)}v(),f()}function f(){for(let T=0;T<r.length;T+=6){const S=r[T+0],x=r[T+2],I=r[T+4],C=Math.max(S,x,I),L=Math.min(S,x,I);C>.9&&L<.1&&(S<.2&&(r[T+0]+=1),x<.2&&(r[T+2]+=1),I<.2&&(r[T+4]+=1))}}function p(T){a.push(T.x,T.y,T.z)}function h(T,S){const x=T*3;S.x=e[x+0],S.y=e[x+1],S.z=e[x+2]}function v(){const T=new K,S=new K,x=new K,I=new K,C=new We,L=new We,F=new We;for(let M=0,E=0;M<a.length;M+=9,E+=6){T.set(a[M+0],a[M+1],a[M+2]),S.set(a[M+3],a[M+4],a[M+5]),x.set(a[M+6],a[M+7],a[M+8]),C.set(r[E+0],r[E+1]),L.set(r[E+2],r[E+3]),F.set(r[E+4],r[E+5]),I.copy(T).add(S).add(x).divideScalar(3);const U=m(I);_(C,E+0,T,U),_(L,E+2,S,U),_(F,E+4,x,U)}}function _(T,S,x,I){I<0&&T.x===1&&(r[S]=T.x-1),x.x===0&&x.z===0&&(r[S]=I/2/Math.PI+.5)}function m(T){return Math.atan2(T.z,-T.x)}function u(T){return Math.atan2(-T.y,Math.sqrt(T.x*T.x+T.z*T.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Er(e.vertices,e.indices,e.radius,e.details)}}class Hl extends Er{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,a,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Hl(e.radius,e.detail)}}class Vl extends Er{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Vl(e.radius,e.detail)}}class Vi extends Zt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const a=e/2,r=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,d=c+1,f=e/o,p=t/c,h=[],v=[],_=[],m=[];for(let u=0;u<d;u++){const T=u*p-r;for(let S=0;S<l;S++){const x=S*f-a;v.push(x,-T,0),_.push(0,0,1),m.push(S/o),m.push(1-u/c)}}for(let u=0;u<c;u++)for(let T=0;T<o;T++){const S=T+l*u,x=T+l*(u+1),I=T+1+l*(u+1),C=T+1+l*u;h.push(S,x,C),h.push(x,I,C)}this.setIndex(h),this.setAttribute("position",new Mt(v,3)),this.setAttribute("normal",new Mt(_,3)),this.setAttribute("uv",new Mt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vi(e.width,e.height,e.widthSegments,e.heightSegments)}}class Wl extends Zt{constructor(e=.5,t=1,n=32,s=1,a=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:a,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const o=[],c=[],l=[],d=[];let f=e;const p=(t-e)/s,h=new K,v=new We;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){const u=a+m/n*r;h.x=f*Math.cos(u),h.y=f*Math.sin(u),c.push(h.x,h.y,h.z),l.push(0,0,1),v.x=(h.x/t+1)/2,v.y=(h.y/t+1)/2,d.push(v.x,v.y)}f+=p}for(let _=0;_<s;_++){const m=_*(n+1);for(let u=0;u<n;u++){const T=u+m,S=T,x=T+n+1,I=T+n+2,C=T+1;o.push(S,x,C),o.push(x,I,C)}}this.setIndex(o),this.setAttribute("position",new Mt(c,3)),this.setAttribute("normal",new Mt(l,3)),this.setAttribute("uv",new Mt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wl(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ps extends Zt{constructor(e=1,t=32,n=16,s=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:a,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(r+o,Math.PI);let l=0;const d=[],f=new K,p=new K,h=[],v=[],_=[],m=[];for(let u=0;u<=n;u++){const T=[],S=u/n;let x=0;u===0&&r===0?x=.5/t:u===n&&c===Math.PI&&(x=-.5/t);for(let I=0;I<=t;I++){const C=I/t;f.x=-e*Math.cos(s+C*a)*Math.sin(r+S*o),f.y=e*Math.cos(r+S*o),f.z=e*Math.sin(s+C*a)*Math.sin(r+S*o),v.push(f.x,f.y,f.z),p.copy(f).normalize(),_.push(p.x,p.y,p.z),m.push(C+x,1-S),T.push(l++)}d.push(T)}for(let u=0;u<n;u++)for(let T=0;T<t;T++){const S=d[u][T+1],x=d[u][T],I=d[u+1][T],C=d[u+1][T+1];(u!==0||r>0)&&h.push(S,x,C),(u!==n-1||c<Math.PI)&&h.push(x,I,C)}this.setIndex(h),this.setAttribute("position",new Mt(v,3)),this.setAttribute("normal",new Mt(_,3)),this.setAttribute("uv",new Mt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ps(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class ql extends Zt{constructor(e=1,t=.4,n=12,s=48,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:a},n=Math.floor(n),s=Math.floor(s);const r=[],o=[],c=[],l=[],d=new K,f=new K,p=new K;for(let h=0;h<=n;h++)for(let v=0;v<=s;v++){const _=v/s*a,m=h/n*Math.PI*2;f.x=(e+t*Math.cos(m))*Math.cos(_),f.y=(e+t*Math.cos(m))*Math.sin(_),f.z=t*Math.sin(m),o.push(f.x,f.y,f.z),d.x=e*Math.cos(_),d.y=e*Math.sin(_),p.subVectors(f,d).normalize(),c.push(p.x,p.y,p.z),l.push(v/s),l.push(h/n)}for(let h=1;h<=n;h++)for(let v=1;v<=s;v++){const _=(s+1)*h+v-1,m=(s+1)*(h-1)+v-1,u=(s+1)*(h-1)+v,T=(s+1)*h+v;r.push(_,m,T),r.push(m,u,T)}this.setIndex(r),this.setAttribute("position",new Mt(o,3)),this.setAttribute("normal",new Mt(c,3)),this.setAttribute("uv",new Mt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ql(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class tu extends Hi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Xe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bl,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Lf extends tu{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new We(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Qe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Xe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Xe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Xe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Df extends Hi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bl,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.combine=Ll,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class If extends Hi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Oh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Nf extends Hi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class nu extends Lt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Xe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Uf extends nu{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const uo=new vt,kc=new K,Oc=new K;class Ff{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new We(512,512),this.mapType=kn,this.map=null,this.mapPass=null,this.matrix=new vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Gl,this._frameExtents=new We(1,1),this._viewportCount=1,this._viewports=[new St(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;kc.setFromMatrixPosition(e.matrixWorld),t.position.copy(kc),Oc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Oc),t.updateMatrixWorld(),uo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uo,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(uo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class fr extends jd{constructor(e=-1,t=1,n=1,s=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let a=n-e,r=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=l*this.view.offsetX,r=a+l*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class kf extends Ff{constructor(){super(new fr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Of extends nu{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Lt.DEFAULT_UP),this.updateMatrix(),this.target=new Lt,this.shadow=new kf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Bf extends Mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}function Bc(i,e,t,n){const s=zf(n);switch(t){case Od:return i*e;case Ul:return i*e/s.components*s.byteLength;case Fl:return i*e/s.components*s.byteLength;case zd:return i*e*2/s.components*s.byteLength;case kl:return i*e*2/s.components*s.byteLength;case Bd:return i*e*3/s.components*s.byteLength;case wn:return i*e*4/s.components*s.byteLength;case Ol:return i*e*4/s.components*s.byteLength;case qa:case Xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ya:case ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wo:case Xo:return Math.max(i,16)*Math.max(e,8)/4;case Vo:case qo:return Math.max(i,8)*Math.max(e,8)/2;case Yo:case jo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ko:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Jo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Zo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Qo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case el:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case tl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case nl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case il:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case sl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case al:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case rl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ol:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ll:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case cl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case dl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ul:case hl:case fl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case pl:case ml:return Math.ceil(i/4)*Math.ceil(e/4)*8;case gl:case vl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function zf(i){switch(i){case kn:case Nd:return{byteLength:1,components:1};case na:case Ud:case ca:return{byteLength:2,components:1};case Il:case Nl:return{byteLength:2,components:4};case zi:case Dl:case Un:return{byteLength:4,components:1};case Fd:case kd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Pl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Pl);function iu(){let i=null,e=!1,t=null,n=null;function s(a,r){t(a,r),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){i=a}}}function $f(i){const e=new WeakMap;function t(o,c){const l=o.array,d=o.usage,f=l.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,l,d),o.onUploadCallback();let h;if(l instanceof Float32Array)h=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)h=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?h=i.HALF_FLOAT:h=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)h=i.SHORT;else if(l instanceof Uint32Array)h=i.UNSIGNED_INT;else if(l instanceof Int32Array)h=i.INT;else if(l instanceof Int8Array)h=i.BYTE;else if(l instanceof Uint8Array)h=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)h=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:p,type:h,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,c,l){const d=c.array,f=c.updateRanges;if(i.bindBuffer(l,o),f.length===0)i.bufferSubData(l,0,d);else{f.sort((h,v)=>h.start-v.start);let p=0;for(let h=1;h<f.length;h++){const v=f[p],_=f[h];_.start<=v.start+v.count+1?v.count=Math.max(v.count,_.start+_.count-v.start):(++p,f[p]=_)}f.length=p+1;for(let h=0,v=f.length;h<v;h++){const _=f[h];i.bufferSubData(l,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function r(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:a,update:r}}var Gf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Hf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Vf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Wf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Yf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,jf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Kf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Qf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ep=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,tp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,np=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ip=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,sp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,rp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,op=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,lp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,cp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,dp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,up=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,hp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,fp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,pp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,vp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,_p="gl_FragColor = linearToOutputTexel( gl_FragColor );",yp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,bp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,xp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Sp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Mp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ep=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,wp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ap=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Cp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Pp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Lp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Dp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ip=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Np=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Up=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Fp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,kp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Op=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Bp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,zp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$p=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Hp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,jp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Kp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,em=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,tm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,nm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,im=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,sm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,am=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,rm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,om=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,dm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,um=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,hm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,fm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,vm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,_m=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ym=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,bm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,xm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Mm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Em=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,wm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Tm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Am=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Cm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Rm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Lm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Dm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Im=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Nm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Um=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Fm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,km=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Om=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,zm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const $m=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ym=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,jm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Km=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Jm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Zm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,e0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,t0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,n0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,i0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,a0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,r0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,o0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,l0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,c0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,d0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,h0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,p0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,g0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,v0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,y0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,b0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ye={alphahash_fragment:Gf,alphahash_pars_fragment:Hf,alphamap_fragment:Vf,alphamap_pars_fragment:Wf,alphatest_fragment:qf,alphatest_pars_fragment:Xf,aomap_fragment:Yf,aomap_pars_fragment:jf,batching_pars_vertex:Kf,batching_vertex:Jf,begin_vertex:Zf,beginnormal_vertex:Qf,bsdfs:ep,iridescence_fragment:tp,bumpmap_pars_fragment:np,clipping_planes_fragment:ip,clipping_planes_pars_fragment:sp,clipping_planes_pars_vertex:ap,clipping_planes_vertex:rp,color_fragment:op,color_pars_fragment:lp,color_pars_vertex:cp,color_vertex:dp,common:up,cube_uv_reflection_fragment:hp,defaultnormal_vertex:fp,displacementmap_pars_vertex:pp,displacementmap_vertex:mp,emissivemap_fragment:gp,emissivemap_pars_fragment:vp,colorspace_fragment:_p,colorspace_pars_fragment:yp,envmap_fragment:bp,envmap_common_pars_fragment:xp,envmap_pars_fragment:Sp,envmap_pars_vertex:Mp,envmap_physical_pars_fragment:Np,envmap_vertex:Ep,fog_vertex:wp,fog_pars_vertex:Tp,fog_fragment:Ap,fog_pars_fragment:Cp,gradientmap_pars_fragment:Rp,lightmap_pars_fragment:Pp,lights_lambert_fragment:Lp,lights_lambert_pars_fragment:Dp,lights_pars_begin:Ip,lights_toon_fragment:Up,lights_toon_pars_fragment:Fp,lights_phong_fragment:kp,lights_phong_pars_fragment:Op,lights_physical_fragment:Bp,lights_physical_pars_fragment:zp,lights_fragment_begin:$p,lights_fragment_maps:Gp,lights_fragment_end:Hp,logdepthbuf_fragment:Vp,logdepthbuf_pars_fragment:Wp,logdepthbuf_pars_vertex:qp,logdepthbuf_vertex:Xp,map_fragment:Yp,map_pars_fragment:jp,map_particle_fragment:Kp,map_particle_pars_fragment:Jp,metalnessmap_fragment:Zp,metalnessmap_pars_fragment:Qp,morphinstance_vertex:em,morphcolor_vertex:tm,morphnormal_vertex:nm,morphtarget_pars_vertex:im,morphtarget_vertex:sm,normal_fragment_begin:am,normal_fragment_maps:rm,normal_pars_fragment:om,normal_pars_vertex:lm,normal_vertex:cm,normalmap_pars_fragment:dm,clearcoat_normal_fragment_begin:um,clearcoat_normal_fragment_maps:hm,clearcoat_pars_fragment:fm,iridescence_pars_fragment:pm,opaque_fragment:mm,packing:gm,premultiplied_alpha_fragment:vm,project_vertex:_m,dithering_fragment:ym,dithering_pars_fragment:bm,roughnessmap_fragment:xm,roughnessmap_pars_fragment:Sm,shadowmap_pars_fragment:Mm,shadowmap_pars_vertex:Em,shadowmap_vertex:wm,shadowmask_pars_fragment:Tm,skinbase_vertex:Am,skinning_pars_vertex:Cm,skinning_vertex:Rm,skinnormal_vertex:Pm,specularmap_fragment:Lm,specularmap_pars_fragment:Dm,tonemapping_fragment:Im,tonemapping_pars_fragment:Nm,transmission_fragment:Um,transmission_pars_fragment:Fm,uv_pars_fragment:km,uv_pars_vertex:Om,uv_vertex:Bm,worldpos_vertex:zm,background_vert:$m,background_frag:Gm,backgroundCube_vert:Hm,backgroundCube_frag:Vm,cube_vert:Wm,cube_frag:qm,depth_vert:Xm,depth_frag:Ym,distanceRGBA_vert:jm,distanceRGBA_frag:Km,equirect_vert:Jm,equirect_frag:Zm,linedashed_vert:Qm,linedashed_frag:e0,meshbasic_vert:t0,meshbasic_frag:n0,meshlambert_vert:i0,meshlambert_frag:s0,meshmatcap_vert:a0,meshmatcap_frag:r0,meshnormal_vert:o0,meshnormal_frag:l0,meshphong_vert:c0,meshphong_frag:d0,meshphysical_vert:u0,meshphysical_frag:h0,meshtoon_vert:f0,meshtoon_frag:p0,points_vert:m0,points_frag:g0,shadow_vert:v0,shadow_frag:_0,sprite_vert:y0,sprite_frag:b0},we={common:{diffuse:{value:new Xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new Xe(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},Cn={basic:{uniforms:Ht([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:Ht([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Xe(0)}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:Ht([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Xe(0)},specular:{value:new Xe(1118481)},shininess:{value:30}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:Ht([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new Xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:Ht([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new Xe(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:Ht([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:Ht([we.points,we.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:Ht([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:Ht([we.common,we.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:Ht([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:Ht([we.sprite,we.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distanceRGBA:{uniforms:Ht([we.common,we.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distanceRGBA_vert,fragmentShader:Ye.distanceRGBA_frag},shadow:{uniforms:Ht([we.lights,we.fog,{color:{value:new Xe(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};Cn.physical={uniforms:Ht([Cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new Xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new Xe(0)},specularColor:{value:new Xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const Ga={r:0,b:0,g:0},Ai=new Tn,x0=new vt;function S0(i,e,t,n,s,a,r){const o=new Xe(0);let c=a===!0?0:1,l,d,f=null,p=0,h=null;function v(S){let x=S.isScene===!0?S.background:null;return x&&x.isTexture&&(x=(S.backgroundBlurriness>0?t:e).get(x)),x}function _(S){let x=!1;const I=v(S);I===null?u(o,c):I&&I.isColor&&(u(I,1),x=!0);const C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,r):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(S,x){const I=v(x);I&&(I.isCubeTexture||I.mapping===Mr)?(d===void 0&&(d=new wt(new Ns(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:Rs(Cn.backgroundCube.uniforms),vertexShader:Cn.backgroundCube.vertexShader,fragmentShader:Cn.backgroundCube.fragmentShader,side:Jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(C,L,F){this.matrixWorld.copyPosition(F.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Ai.copy(x.backgroundRotation),Ai.x*=-1,Ai.y*=-1,Ai.z*=-1,I.isCubeTexture&&I.isRenderTargetTexture===!1&&(Ai.y*=-1,Ai.z*=-1),d.material.uniforms.envMap.value=I,d.material.uniforms.flipEnvMap.value=I.isCubeTexture&&I.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(x0.makeRotationFromEuler(Ai)),d.material.toneMapped=lt.getTransfer(I.colorSpace)!==ut,(f!==I||p!==I.version||h!==i.toneMapping)&&(d.material.needsUpdate=!0,f=I,p=I.version,h=i.toneMapping),d.layers.enableAll(),S.unshift(d,d.geometry,d.material,0,0,null)):I&&I.isTexture&&(l===void 0&&(l=new wt(new Vi(2,2),new Qn({name:"BackgroundMaterial",uniforms:Rs(Cn.background.uniforms),vertexShader:Cn.background.vertexShader,fragmentShader:Cn.background.fragmentShader,side:yi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=I,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=lt.getTransfer(I.colorSpace)!==ut,I.matrixAutoUpdate===!0&&I.updateMatrix(),l.material.uniforms.uvTransform.value.copy(I.matrix),(f!==I||p!==I.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,f=I,p=I.version,h=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function u(S,x){S.getRGB(Ga,Yd(i)),n.buffers.color.setClear(Ga.r,Ga.g,Ga.b,x,r)}function T(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,x=1){o.set(S),c=x,u(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,u(o,c)},render:_,addToRenderList:m,dispose:T}}function M0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null);let a=s,r=!1;function o(E,U,G,q,ee){let ue=!1;const le=f(q,G,U);a!==le&&(a=le,l(a.object)),ue=h(E,q,G,ee),ue&&v(E,q,G,ee),ee!==null&&e.update(ee,i.ELEMENT_ARRAY_BUFFER),(ue||r)&&(r=!1,x(E,U,G,q),ee!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(ee).buffer))}function c(){return i.createVertexArray()}function l(E){return i.bindVertexArray(E)}function d(E){return i.deleteVertexArray(E)}function f(E,U,G){const q=G.wireframe===!0;let ee=n[E.id];ee===void 0&&(ee={},n[E.id]=ee);let ue=ee[U.id];ue===void 0&&(ue={},ee[U.id]=ue);let le=ue[q];return le===void 0&&(le=p(c()),ue[q]=le),le}function p(E){const U=[],G=[],q=[];for(let ee=0;ee<t;ee++)U[ee]=0,G[ee]=0,q[ee]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:G,attributeDivisors:q,object:E,attributes:{},index:null}}function h(E,U,G,q){const ee=a.attributes,ue=U.attributes;let le=0;const xe=G.getAttributes();for(const oe in xe)if(xe[oe].location>=0){const Te=ee[oe];let Ne=ue[oe];if(Ne===void 0&&(oe==="instanceMatrix"&&E.instanceMatrix&&(Ne=E.instanceMatrix),oe==="instanceColor"&&E.instanceColor&&(Ne=E.instanceColor)),Te===void 0||Te.attribute!==Ne||Ne&&Te.data!==Ne.data)return!0;le++}return a.attributesNum!==le||a.index!==q}function v(E,U,G,q){const ee={},ue=U.attributes;let le=0;const xe=G.getAttributes();for(const oe in xe)if(xe[oe].location>=0){let Te=ue[oe];Te===void 0&&(oe==="instanceMatrix"&&E.instanceMatrix&&(Te=E.instanceMatrix),oe==="instanceColor"&&E.instanceColor&&(Te=E.instanceColor));const Ne={};Ne.attribute=Te,Te&&Te.data&&(Ne.data=Te.data),ee[oe]=Ne,le++}a.attributes=ee,a.attributesNum=le,a.index=q}function _(){const E=a.newAttributes;for(let U=0,G=E.length;U<G;U++)E[U]=0}function m(E){u(E,0)}function u(E,U){const G=a.newAttributes,q=a.enabledAttributes,ee=a.attributeDivisors;G[E]=1,q[E]===0&&(i.enableVertexAttribArray(E),q[E]=1),ee[E]!==U&&(i.vertexAttribDivisor(E,U),ee[E]=U)}function T(){const E=a.newAttributes,U=a.enabledAttributes;for(let G=0,q=U.length;G<q;G++)U[G]!==E[G]&&(i.disableVertexAttribArray(G),U[G]=0)}function S(E,U,G,q,ee,ue,le){le===!0?i.vertexAttribIPointer(E,U,G,ee,ue):i.vertexAttribPointer(E,U,G,q,ee,ue)}function x(E,U,G,q){_();const ee=q.attributes,ue=G.getAttributes(),le=U.defaultAttributeValues;for(const xe in ue){const oe=ue[xe];if(oe.location>=0){let Ee=ee[xe];if(Ee===void 0&&(xe==="instanceMatrix"&&E.instanceMatrix&&(Ee=E.instanceMatrix),xe==="instanceColor"&&E.instanceColor&&(Ee=E.instanceColor)),Ee!==void 0){const Te=Ee.normalized,Ne=Ee.itemSize,je=e.get(Ee);if(je===void 0)continue;const st=je.buffer,at=je.type,rt=je.bytesPerElement,fe=at===i.INT||at===i.UNSIGNED_INT||Ee.gpuType===Dl;if(Ee.isInterleavedBufferAttribute){const ge=Ee.data,ve=ge.stride,_e=Ee.offset;if(ge.isInstancedInterleavedBuffer){for(let be=0;be<oe.locationSize;be++)u(oe.location+be,ge.meshPerAttribute);E.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let be=0;be<oe.locationSize;be++)m(oe.location+be);i.bindBuffer(i.ARRAY_BUFFER,st);for(let be=0;be<oe.locationSize;be++)S(oe.location+be,Ne/oe.locationSize,at,Te,ve*rt,(_e+Ne/oe.locationSize*be)*rt,fe)}else{if(Ee.isInstancedBufferAttribute){for(let ge=0;ge<oe.locationSize;ge++)u(oe.location+ge,Ee.meshPerAttribute);E.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let ge=0;ge<oe.locationSize;ge++)m(oe.location+ge);i.bindBuffer(i.ARRAY_BUFFER,st);for(let ge=0;ge<oe.locationSize;ge++)S(oe.location+ge,Ne/oe.locationSize,at,Te,Ne*rt,Ne/oe.locationSize*ge*rt,fe)}}else if(le!==void 0){const Te=le[xe];if(Te!==void 0)switch(Te.length){case 2:i.vertexAttrib2fv(oe.location,Te);break;case 3:i.vertexAttrib3fv(oe.location,Te);break;case 4:i.vertexAttrib4fv(oe.location,Te);break;default:i.vertexAttrib1fv(oe.location,Te)}}}}T()}function I(){F();for(const E in n){const U=n[E];for(const G in U){const q=U[G];for(const ee in q)d(q[ee].object),delete q[ee];delete U[G]}delete n[E]}}function C(E){if(n[E.id]===void 0)return;const U=n[E.id];for(const G in U){const q=U[G];for(const ee in q)d(q[ee].object),delete q[ee];delete U[G]}delete n[E.id]}function L(E){for(const U in n){const G=n[U];if(G[E.id]===void 0)continue;const q=G[E.id];for(const ee in q)d(q[ee].object),delete q[ee];delete G[E.id]}}function F(){M(),r=!0,a!==s&&(a=s,l(a.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:F,resetDefaultState:M,dispose:I,releaseStatesOfGeometry:C,releaseStatesOfProgram:L,initAttributes:_,enableAttribute:m,disableUnusedAttributes:T}}function E0(i,e,t){let n;function s(l){n=l}function a(l,d){i.drawArrays(n,l,d),t.update(d,n,1)}function r(l,d,f){f!==0&&(i.drawArraysInstanced(n,l,d,f),t.update(d,n,f))}function o(l,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,d,0,f);let h=0;for(let v=0;v<f;v++)h+=d[v];t.update(h,n,1)}function c(l,d,f,p){if(f===0)return;const h=e.get("WEBGL_multi_draw");if(h===null)for(let v=0;v<l.length;v++)r(l[v],d[v],p[v]);else{h.multiDrawArraysInstancedWEBGL(n,l,0,d,0,p,0,f);let v=0;for(let _=0;_<f;_++)v+=d[_]*p[_];t.update(v,n,1)}}this.setMode=s,this.render=a,this.renderInstances=r,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function w0(i,e,t,n){let s;function a(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const L=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(L.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(L){return!(L!==wn&&n.convert(L)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(L){const F=L===ca&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(L!==kn&&n.convert(L)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&L!==Un&&!F)}function c(L){if(L==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";L="mediump"}return L==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const d=c(l);d!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);const f=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=v>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:p,maxTextures:h,maxVertexTextures:v,maxTextureSize:_,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:T,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:I,maxSamples:C}}function T0(i){const e=this;let t=null,n=0,s=!1,a=!1;const r=new Ri,o=new qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,p){const h=f.length!==0||p||n!==0||s;return s=p,n=f.length,h},this.beginShadows=function(){a=!0,d(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(f,p){t=d(f,p,0)},this.setState=function(f,p,h){const v=f.clippingPlanes,_=f.clipIntersection,m=f.clipShadows,u=i.get(f);if(!s||v===null||v.length===0||a&&!m)a?d(null):l();else{const T=a?0:n,S=T*4;let x=u.clippingState||null;c.value=x,x=d(v,p,S,h);for(let I=0;I!==S;++I)x[I]=t[I];u.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=T}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(f,p,h,v){const _=f!==null?f.length:0;let m=null;if(_!==0){if(m=c.value,v!==!0||m===null){const u=h+_*4,T=p.matrixWorldInverse;o.getNormalMatrix(T),(m===null||m.length<u)&&(m=new Float32Array(u));for(let S=0,x=h;S!==_;++S,x+=4)r.copy(f[S]).applyMatrix4(T,o),r.normal.toArray(m,x),m[x+3]=r.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function A0(i){let e=new WeakMap;function t(r,o){return o===zo?r.mapping=Ts:o===$o&&(r.mapping=As),r}function n(r){if(r&&r.isTexture){const o=r.mapping;if(o===zo||o===$o)if(e.has(r)){const c=e.get(r).texture;return t(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new xf(c.height);return l.fromEquirectangularTexture(i,r),e.set(r,l),r.addEventListener("dispose",s),t(l.texture,r.mapping)}else return null}}return r}function s(r){const o=r.target;o.removeEventListener("dispose",s);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}const gs=4,zc=[.125,.215,.35,.446,.526,.582],Ii=20,ho=new fr,$c=new Xe;let fo=null,po=0,mo=0,go=!1;const Pi=(1+Math.sqrt(5))/2,hs=1/Pi,Gc=[new K(-Pi,hs,0),new K(Pi,hs,0),new K(-hs,0,Pi),new K(hs,0,Pi),new K(0,Pi,-hs),new K(0,Pi,hs),new K(-1,1,-1),new K(1,1,-1),new K(-1,1,1),new K(1,1,1)],C0=new K;class Hc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,a={}){const{size:r=256,position:o=C0}=a;fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Wc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(fo,po,mo),this._renderer.xr.enabled=go,e.scissorTest=!1,Ha(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ts||e.mapping===As?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Nn,minFilter:Nn,generateMipmaps:!1,type:ca,format:wn,colorSpace:Cs,depthBuffer:!1},s=Vc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Vc(e,t,n);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=R0(a)),this._blurMaterial=P0(a,e,t)}return s}_compileMaterial(e){const t=new wt(this._lodPlanes[0],e);this._renderer.compile(t,ho)}_sceneToCubeUV(e,t,n,s,a){const c=new Mn(90,1,t,n),l=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],f=this._renderer,p=f.autoClear,h=f.toneMapping;f.getClearColor($c),f.toneMapping=mi,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null));const _=new An({name:"PMREM.Background",side:Jt,depthWrite:!1,depthTest:!1}),m=new wt(new Ns,_);let u=!1;const T=e.background;T?T.isColor&&(_.color.copy(T),e.background=null,u=!0):(_.color.copy($c),u=!0);for(let S=0;S<6;S++){const x=S%3;x===0?(c.up.set(0,l[S],0),c.position.set(a.x,a.y,a.z),c.lookAt(a.x+d[S],a.y,a.z)):x===1?(c.up.set(0,0,l[S]),c.position.set(a.x,a.y,a.z),c.lookAt(a.x,a.y+d[S],a.z)):(c.up.set(0,l[S],0),c.position.set(a.x,a.y,a.z),c.lookAt(a.x,a.y,a.z+d[S]));const I=this._cubeSize;Ha(s,x*I,S>2?I:0,I,I),f.setRenderTarget(s),u&&f.render(m,c),f.render(e,c)}m.geometry.dispose(),m.material.dispose(),f.toneMapping=h,f.autoClear=p,e.background=T}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Ts||e.mapping===As;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=qc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Wc());const a=s?this._cubemapMaterial:this._equirectMaterial,r=new wt(this._lodPlanes[0],a),o=a.uniforms;o.envMap.value=e;const c=this._cubeSize;Ha(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(r,ho)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let a=1;a<s;a++){const r=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),o=Gc[(s-a-1)%Gc.length];this._blur(e,a-1,a,r,o)}t.autoClear=n}_blur(e,t,n,s,a){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,n,s,"latitudinal",a),this._halfBlur(r,e,n,n,s,"longitudinal",a)}_halfBlur(e,t,n,s,a,r,o){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,f=new wt(this._lodPlanes[s],l),p=l.uniforms,h=this._sizeLods[n]-1,v=isFinite(a)?Math.PI/(2*h):2*Math.PI/(2*Ii-1),_=a/v,m=isFinite(a)?1+Math.floor(d*_):Ii;m>Ii&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ii}`);const u=[];let T=0;for(let L=0;L<Ii;++L){const F=L/_,M=Math.exp(-F*F/2);u.push(M),L===0?T+=M:L<m&&(T+=2*M)}for(let L=0;L<u.length;L++)u[L]=u[L]/T;p.envMap.value=e.texture,p.samples.value=m,p.weights.value=u,p.latitudinal.value=r==="latitudinal",o&&(p.poleAxis.value=o);const{_lodMax:S}=this;p.dTheta.value=v,p.mipInt.value=S-n;const x=this._sizeLods[s],I=3*x*(s>S-gs?s-S+gs:0),C=4*(this._cubeSize-x);Ha(t,I,C,3*x,2*x),c.setRenderTarget(t),c.render(f,ho)}}function R0(i){const e=[],t=[],n=[];let s=i;const a=i-gs+1+zc.length;for(let r=0;r<a;r++){const o=Math.pow(2,s);t.push(o);let c=1/o;r>i-gs?c=zc[r-i+gs-1]:r===0&&(c=0),n.push(c);const l=1/(o-2),d=-l,f=1+l,p=[d,d,f,d,f,f,d,d,f,f,d,f],h=6,v=6,_=3,m=2,u=1,T=new Float32Array(_*v*h),S=new Float32Array(m*v*h),x=new Float32Array(u*v*h);for(let C=0;C<h;C++){const L=C%3*2/3-1,F=C>2?0:-1,M=[L,F,0,L+2/3,F,0,L+2/3,F+1,0,L,F,0,L+2/3,F+1,0,L,F+1,0];T.set(M,_*v*C),S.set(p,m*v*C);const E=[C,C,C,C,C,C];x.set(E,u*v*C)}const I=new Zt;I.setAttribute("position",new cn(T,_)),I.setAttribute("uv",new cn(S,m)),I.setAttribute("faceIndex",new cn(x,u)),e.push(I),s>gs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Vc(i,e,t){const n=new bi(i,e,t);return n.texture.mapping=Mr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ha(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function P0(i,e,t){const n=new Float32Array(Ii),s=new K(0,1,0);return new Qn({name:"SphericalGaussianBlur",defines:{n:Ii,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Xl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function Wc(){return new Qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Xl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function qc(){return new Qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function Xl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function L0(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===zo||c===$o,d=c===Ts||c===As;if(l||d){let f=e.get(o);const p=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==p)return t===null&&(t=new Hc(i)),f=l?t.fromEquirectangular(o,f):t.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),f.texture;if(f!==void 0)return f.texture;{const h=o.image;return l&&h&&h.height>0||d&&h&&s(h)?(t===null&&(t=new Hc(i)),f=l?t.fromEquirectangular(o):t.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),o.addEventListener("dispose",a),f.texture):null}}}return o}function s(o){let c=0;const l=6;for(let d=0;d<l;d++)o[d]!==void 0&&c++;return c===l}function a(o){const c=o.target;c.removeEventListener("dispose",a);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:r}}function D0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&ra("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function I0(i,e,t,n){const s={},a=new WeakMap;function r(f){const p=f.target;p.index!==null&&e.remove(p.index);for(const v in p.attributes)e.remove(p.attributes[v]);p.removeEventListener("dispose",r),delete s[p.id];const h=a.get(p);h&&(e.remove(h),a.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function o(f,p){return s[p.id]===!0||(p.addEventListener("dispose",r),s[p.id]=!0,t.memory.geometries++),p}function c(f){const p=f.attributes;for(const h in p)e.update(p[h],i.ARRAY_BUFFER)}function l(f){const p=[],h=f.index,v=f.attributes.position;let _=0;if(h!==null){const T=h.array;_=h.version;for(let S=0,x=T.length;S<x;S+=3){const I=T[S+0],C=T[S+1],L=T[S+2];p.push(I,C,C,L,L,I)}}else if(v!==void 0){const T=v.array;_=v.version;for(let S=0,x=T.length/3-1;S<x;S+=3){const I=S+0,C=S+1,L=S+2;p.push(I,C,C,L,L,I)}}else return;const m=new(Gd(p)?Xd:qd)(p,1);m.version=_;const u=a.get(f);u&&e.remove(u),a.set(f,m)}function d(f){const p=a.get(f);if(p){const h=f.index;h!==null&&p.version<h.version&&l(f)}else l(f);return a.get(f)}return{get:o,update:c,getWireframeAttribute:d}}function N0(i,e,t){let n;function s(p){n=p}let a,r;function o(p){a=p.type,r=p.bytesPerElement}function c(p,h){i.drawElements(n,h,a,p*r),t.update(h,n,1)}function l(p,h,v){v!==0&&(i.drawElementsInstanced(n,h,a,p*r,v),t.update(h,n,v))}function d(p,h,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,a,p,0,v);let m=0;for(let u=0;u<v;u++)m+=h[u];t.update(m,n,1)}function f(p,h,v,_){if(v===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<p.length;u++)l(p[u]/r,h[u],_[u]);else{m.multiDrawElementsInstancedWEBGL(n,h,0,a,p,0,_,0,v);let u=0;for(let T=0;T<v;T++)u+=h[T]*_[T];t.update(u,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=d,this.renderMultiDrawInstances=f}function U0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,o){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=o*(a/3);break;case i.LINES:t.lines+=o*(a/2);break;case i.LINE_STRIP:t.lines+=o*(a-1);break;case i.LINE_LOOP:t.lines+=o*a;break;case i.POINTS:t.points+=o*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function F0(i,e,t){const n=new WeakMap,s=new St;function a(r,o,c){const l=r.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=d!==void 0?d.length:0;let p=n.get(o);if(p===void 0||p.count!==f){let M=function(){L.dispose(),n.delete(o),o.removeEventListener("dispose",M)};p!==void 0&&p.texture.dispose();const h=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let S=0;h===!0&&(S=1),v===!0&&(S=2),_===!0&&(S=3);let x=o.attributes.position.count*S,I=1;x>e.maxTextureSize&&(I=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);const C=new Float32Array(x*I*4*f),L=new Hd(C,x,I,f);L.type=Un,L.needsUpdate=!0;const F=S*4;for(let E=0;E<f;E++){const U=m[E],G=u[E],q=T[E],ee=x*I*4*E;for(let ue=0;ue<U.count;ue++){const le=ue*F;h===!0&&(s.fromBufferAttribute(U,ue),C[ee+le+0]=s.x,C[ee+le+1]=s.y,C[ee+le+2]=s.z,C[ee+le+3]=0),v===!0&&(s.fromBufferAttribute(G,ue),C[ee+le+4]=s.x,C[ee+le+5]=s.y,C[ee+le+6]=s.z,C[ee+le+7]=0),_===!0&&(s.fromBufferAttribute(q,ue),C[ee+le+8]=s.x,C[ee+le+9]=s.y,C[ee+le+10]=s.z,C[ee+le+11]=q.itemSize===4?s.w:1)}}p={count:f,texture:L,size:new We(x,I)},n.set(o,p),o.addEventListener("dispose",M)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let h=0;for(let _=0;_<l.length;_++)h+=l[_];const v=o.morphTargetsRelative?1:1-h;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",p.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:a}}function k0(i,e,t,n){let s=new WeakMap;function a(c){const l=n.render.frame,d=c.geometry,f=e.get(c,d);if(s.get(f)!==l&&(e.update(f),s.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const p=c.skeleton;s.get(p)!==l&&(p.update(),s.set(p,l))}return f}function r(){s=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:a,dispose:r}}const su=new zt,Xc=new Qd(1,1),au=new Hd,ru=new nf,ou=new Kd,Yc=[],jc=[],Kc=new Float32Array(16),Jc=new Float32Array(9),Zc=new Float32Array(4);function Us(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let a=Yc[s];if(a===void 0&&(a=new Float32Array(s),Yc[s]=a),e!==0){n.toArray(a,0);for(let r=1,o=0;r!==e;++r)o+=t,i[r].toArray(a,o)}return a}function Dt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function It(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function wr(i,e){let t=jc[e];t===void 0&&(t=new Int32Array(e),jc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function O0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function B0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2fv(this.addr,e),It(t,e)}}function z0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Dt(t,e))return;i.uniform3fv(this.addr,e),It(t,e)}}function $0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4fv(this.addr,e),It(t,e)}}function G0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;Zc.set(n),i.uniformMatrix2fv(this.addr,!1,Zc),It(t,n)}}function H0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;Jc.set(n),i.uniformMatrix3fv(this.addr,!1,Jc),It(t,n)}}function V0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Dt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),It(t,e)}else{if(Dt(t,n))return;Kc.set(n),i.uniformMatrix4fv(this.addr,!1,Kc),It(t,n)}}function W0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function q0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2iv(this.addr,e),It(t,e)}}function X0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3iv(this.addr,e),It(t,e)}}function Y0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4iv(this.addr,e),It(t,e)}}function j0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function K0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Dt(t,e))return;i.uniform2uiv(this.addr,e),It(t,e)}}function J0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Dt(t,e))return;i.uniform3uiv(this.addr,e),It(t,e)}}function Z0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Dt(t,e))return;i.uniform4uiv(this.addr,e),It(t,e)}}function Q0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?(Xc.compareFunction=$d,a=Xc):a=su,t.setTexture2D(e||a,s)}function eg(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||ru,s)}function tg(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||ou,s)}function ng(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||au,s)}function ig(i){switch(i){case 5126:return O0;case 35664:return B0;case 35665:return z0;case 35666:return $0;case 35674:return G0;case 35675:return H0;case 35676:return V0;case 5124:case 35670:return W0;case 35667:case 35671:return q0;case 35668:case 35672:return X0;case 35669:case 35673:return Y0;case 5125:return j0;case 36294:return K0;case 36295:return J0;case 36296:return Z0;case 35678:case 36198:case 36298:case 36306:case 35682:return Q0;case 35679:case 36299:case 36307:return eg;case 35680:case 36300:case 36308:case 36293:return tg;case 36289:case 36303:case 36311:case 36292:return ng}}function sg(i,e){i.uniform1fv(this.addr,e)}function ag(i,e){const t=Us(e,this.size,2);i.uniform2fv(this.addr,t)}function rg(i,e){const t=Us(e,this.size,3);i.uniform3fv(this.addr,t)}function og(i,e){const t=Us(e,this.size,4);i.uniform4fv(this.addr,t)}function lg(i,e){const t=Us(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function cg(i,e){const t=Us(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function dg(i,e){const t=Us(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ug(i,e){i.uniform1iv(this.addr,e)}function hg(i,e){i.uniform2iv(this.addr,e)}function fg(i,e){i.uniform3iv(this.addr,e)}function pg(i,e){i.uniform4iv(this.addr,e)}function mg(i,e){i.uniform1uiv(this.addr,e)}function gg(i,e){i.uniform2uiv(this.addr,e)}function vg(i,e){i.uniform3uiv(this.addr,e)}function _g(i,e){i.uniform4uiv(this.addr,e)}function yg(i,e,t){const n=this.cache,s=e.length,a=wr(t,s);Dt(n,a)||(i.uniform1iv(this.addr,a),It(n,a));for(let r=0;r!==s;++r)t.setTexture2D(e[r]||su,a[r])}function bg(i,e,t){const n=this.cache,s=e.length,a=wr(t,s);Dt(n,a)||(i.uniform1iv(this.addr,a),It(n,a));for(let r=0;r!==s;++r)t.setTexture3D(e[r]||ru,a[r])}function xg(i,e,t){const n=this.cache,s=e.length,a=wr(t,s);Dt(n,a)||(i.uniform1iv(this.addr,a),It(n,a));for(let r=0;r!==s;++r)t.setTextureCube(e[r]||ou,a[r])}function Sg(i,e,t){const n=this.cache,s=e.length,a=wr(t,s);Dt(n,a)||(i.uniform1iv(this.addr,a),It(n,a));for(let r=0;r!==s;++r)t.setTexture2DArray(e[r]||au,a[r])}function Mg(i){switch(i){case 5126:return sg;case 35664:return ag;case 35665:return rg;case 35666:return og;case 35674:return lg;case 35675:return cg;case 35676:return dg;case 5124:case 35670:return ug;case 35667:case 35671:return hg;case 35668:case 35672:return fg;case 35669:case 35673:return pg;case 5125:return mg;case 36294:return gg;case 36295:return vg;case 36296:return _g;case 35678:case 36198:case 36298:case 36306:case 35682:return yg;case 35679:case 36299:case 36307:return bg;case 35680:case 36300:case 36308:case 36293:return xg;case 36289:case 36303:case 36311:case 36292:return Sg}}class Eg{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ig(t.type)}}class wg{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Mg(t.type)}}class Tg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let a=0,r=s.length;a!==r;++a){const o=s[a];o.setValue(e,t[o.id],n)}}}const vo=/(\w+)(\])?(\[|\.)?/g;function Qc(i,e){i.seq.push(e),i.map[e.id]=e}function Ag(i,e,t){const n=i.name,s=n.length;for(vo.lastIndex=0;;){const a=vo.exec(n),r=vo.lastIndex;let o=a[1];const c=a[2]==="]",l=a[3];if(c&&(o=o|0),l===void 0||l==="["&&r+2===s){Qc(t,l===void 0?new Eg(o,i,e):new wg(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new Tg(o),Qc(t,f)),t=f}}}class Ka{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const a=e.getActiveUniform(t,s),r=e.getUniformLocation(t,a.name);Ag(a,r,this)}}setValue(e,t,n,s){const a=this.map[t];a!==void 0&&a.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let a=0,r=t.length;a!==r;++a){const o=t[a],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,a=e.length;s!==a;++s){const r=e[s];r.id in t&&n.push(r)}return n}}function ed(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Cg=37297;let Rg=0;function Pg(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let r=s;r<a;r++){const o=r+1;n.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return n.join(`
`)}const td=new qe;function Lg(i){lt._getMatrix(td,lt.workingColorSpace,i);const e=`mat3( ${td.elements.map(t=>t.toFixed(4))} )`;switch(lt.getTransfer(i)){case lr:return[e,"LinearTransferOETF"];case ut:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function nd(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),a=(i.getShaderInfoLog(e)||"").trim();if(n&&a==="")return"";const r=/ERROR: 0:(\d+)/.exec(a);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+a+`

`+Pg(i.getShaderSource(e),o)}else return a}function Dg(i,e){const t=Lg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Ig(i,e){let t;switch(e){case Ph:t="Linear";break;case Lh:t="Reinhard";break;case Dh:t="Cineon";break;case Ih:t="ACESFilmic";break;case Uh:t="AgX";break;case Fh:t="Neutral";break;case Nh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Va=new K;function Ng(){lt.getLuminanceCoefficients(Va);const i=Va.x.toFixed(4),e=Va.y.toFixed(4),t=Va.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ug(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Js).join(`
`)}function Fg(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function kg(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const a=i.getActiveAttrib(e,s),r=a.name;let o=1;a.type===i.FLOAT_MAT2&&(o=2),a.type===i.FLOAT_MAT3&&(o=3),a.type===i.FLOAT_MAT4&&(o=4),t[r]={type:a.type,location:i.getAttribLocation(e,r),locationSize:o}}return t}function Js(i){return i!==""}function id(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function sd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Og=/^[ \t]*#include +<([\w\d./]+)>/gm;function bl(i){return i.replace(Og,zg)}const Bg=new Map;function zg(i,e){let t=Ye[e];if(t===void 0){const n=Bg.get(e);if(n!==void 0)t=Ye[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return bl(t)}const $g=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ad(i){return i.replace($g,Gg)}function Gg(i,e,t,n){let s="";for(let a=parseInt(e);a<parseInt(t);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function rd(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Hg(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Dd?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===ch?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===jn&&(e="SHADOWMAP_TYPE_VSM"),e}function Vg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ts:case As:e="ENVMAP_TYPE_CUBE";break;case Mr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Wg(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===As&&(e="ENVMAP_MODE_REFRACTION"),e}function qg(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Ll:e="ENVMAP_BLENDING_MULTIPLY";break;case Ch:e="ENVMAP_BLENDING_MIX";break;case Rh:e="ENVMAP_BLENDING_ADD";break}return e}function Xg(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Yg(i,e,t,n){const s=i.getContext(),a=t.defines;let r=t.vertexShader,o=t.fragmentShader;const c=Hg(t),l=Vg(t),d=Wg(t),f=qg(t),p=Xg(t),h=Ug(t),v=Fg(a),_=s.createProgram();let m,u,T=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Js).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Js).join(`
`),u.length>0&&(u+=`
`)):(m=[rd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Js).join(`
`),u=[rd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+f:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==mi?"#define TONE_MAPPING":"",t.toneMapping!==mi?Ye.tonemapping_pars_fragment:"",t.toneMapping!==mi?Ig("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,Dg("linearToOutputTexel",t.outputColorSpace),Ng(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Js).join(`
`)),r=bl(r),r=id(r,t),r=sd(r,t),o=bl(o),o=id(o,t),o=sd(o,t),r=ad(r),o=ad(o),t.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,m=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===fc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const S=T+m+r,x=T+u+o,I=ed(s,s.VERTEX_SHADER,S),C=ed(s,s.FRAGMENT_SHADER,x);s.attachShader(_,I),s.attachShader(_,C),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function L(U){if(i.debug.checkShaderErrors){const G=s.getProgramInfoLog(_)||"",q=s.getShaderInfoLog(I)||"",ee=s.getShaderInfoLog(C)||"",ue=G.trim(),le=q.trim(),xe=ee.trim();let oe=!0,Ee=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(oe=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,I,C);else{const Te=nd(s,I,"vertex"),Ne=nd(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+ue+`
`+Te+`
`+Ne)}else ue!==""?console.warn("THREE.WebGLProgram: Program Info Log:",ue):(le===""||xe==="")&&(Ee=!1);Ee&&(U.diagnostics={runnable:oe,programLog:ue,vertexShader:{log:le,prefix:m},fragmentShader:{log:xe,prefix:u}})}s.deleteShader(I),s.deleteShader(C),F=new Ka(s,_),M=kg(s,_)}let F;this.getUniforms=function(){return F===void 0&&L(this),F};let M;this.getAttributes=function(){return M===void 0&&L(this),M};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(_,Cg)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Rg++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=I,this.fragmentShader=C,this}let jg=0;class Kg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),a=this._getShaderStage(n),r=this._getShaderCacheForMaterial(e);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(a)===!1&&(r.add(a),a.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Jg(e),t.set(e,n)),n}}class Jg{constructor(e){this.id=jg++,this.code=e,this.usedTimes=0}}function Zg(i,e,t,n,s,a,r){const o=new Vd,c=new Kg,l=new Set,d=[],f=s.logarithmicDepthBuffer,p=s.vertexTextures;let h=s.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return l.add(M),M===0?"uv":`uv${M}`}function m(M,E,U,G,q){const ee=G.fog,ue=q.geometry,le=M.isMeshStandardMaterial?G.environment:null,xe=(M.isMeshStandardMaterial?t:e).get(M.envMap||le),oe=xe&&xe.mapping===Mr?xe.image.height:null,Ee=v[M.type];M.precision!==null&&(h=s.getMaxPrecision(M.precision),h!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",h,"instead."));const Te=ue.morphAttributes.position||ue.morphAttributes.normal||ue.morphAttributes.color,Ne=Te!==void 0?Te.length:0;let je=0;ue.morphAttributes.position!==void 0&&(je=1),ue.morphAttributes.normal!==void 0&&(je=2),ue.morphAttributes.color!==void 0&&(je=3);let st,at,rt,fe;if(Ee){const re=Cn[Ee];st=re.vertexShader,at=re.fragmentShader}else st=M.vertexShader,at=M.fragmentShader,c.update(M),rt=c.getVertexShaderID(M),fe=c.getFragmentShaderID(M);const ge=i.getRenderTarget(),ve=i.state.buffers.depth.getReversed(),_e=q.isInstancedMesh===!0,be=q.isBatchedMesh===!0,$e=!!M.map,et=!!M.matcap,N=!!xe,Ge=!!M.aoMap,Re=!!M.lightMap,Oe=!!M.bumpMap,Le=!!M.normalMap,pt=!!M.displacementMap,ce=!!M.emissiveMap,Se=!!M.metalnessMap,Fe=!!M.roughnessMap,ke=M.anisotropy>0,w=M.clearcoat>0,y=M.dispersion>0,$=M.iridescence>0,W=M.sheen>0,ie=M.transmission>0,z=ke&&!!M.anisotropyMap,H=w&&!!M.clearcoatMap,k=w&&!!M.clearcoatNormalMap,J=w&&!!M.clearcoatRoughnessMap,Q=$&&!!M.iridescenceMap,j=$&&!!M.iridescenceThicknessMap,Z=W&&!!M.sheenColorMap,pe=W&&!!M.sheenRoughnessMap,de=!!M.specularMap,me=!!M.specularColorMap,Ue=!!M.specularIntensityMap,b=ie&&!!M.transmissionMap,P=ie&&!!M.thicknessMap,D=!!M.gradientMap,B=!!M.alphaMap,O=M.alphaTest>0,R=!!M.alphaHash,Y=!!M.extensions;let he=mi;M.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(he=i.toneMapping);const te={shaderID:Ee,shaderType:M.type,shaderName:M.name,vertexShader:st,fragmentShader:at,defines:M.defines,customVertexShaderID:rt,customFragmentShaderID:fe,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:h,batching:be,batchingColor:be&&q._colorsTexture!==null,instancing:_e,instancingColor:_e&&q.instanceColor!==null,instancingMorph:_e&&q.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:ge===null?i.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:Cs,alphaToCoverage:!!M.alphaToCoverage,map:$e,matcap:et,envMap:N,envMapMode:N&&xe.mapping,envMapCubeUVHeight:oe,aoMap:Ge,lightMap:Re,bumpMap:Oe,normalMap:Le,displacementMap:p&&pt,emissiveMap:ce,normalMapObjectSpace:Le&&M.normalMapType===zh,normalMapTangentSpace:Le&&M.normalMapType===Bl,metalnessMap:Se,roughnessMap:Fe,anisotropy:ke,anisotropyMap:z,clearcoat:w,clearcoatMap:H,clearcoatNormalMap:k,clearcoatRoughnessMap:J,dispersion:y,iridescence:$,iridescenceMap:Q,iridescenceThicknessMap:j,sheen:W,sheenColorMap:Z,sheenRoughnessMap:pe,specularMap:de,specularColorMap:me,specularIntensityMap:Ue,transmission:ie,transmissionMap:b,thicknessMap:P,gradientMap:D,opaque:M.transparent===!1&&M.blending===_s&&M.alphaToCoverage===!1,alphaMap:B,alphaTest:O,alphaHash:R,combine:M.combine,mapUv:$e&&_(M.map.channel),aoMapUv:Ge&&_(M.aoMap.channel),lightMapUv:Re&&_(M.lightMap.channel),bumpMapUv:Oe&&_(M.bumpMap.channel),normalMapUv:Le&&_(M.normalMap.channel),displacementMapUv:pt&&_(M.displacementMap.channel),emissiveMapUv:ce&&_(M.emissiveMap.channel),metalnessMapUv:Se&&_(M.metalnessMap.channel),roughnessMapUv:Fe&&_(M.roughnessMap.channel),anisotropyMapUv:z&&_(M.anisotropyMap.channel),clearcoatMapUv:H&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:k&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:J&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Q&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:j&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Z&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:pe&&_(M.sheenRoughnessMap.channel),specularMapUv:de&&_(M.specularMap.channel),specularColorMapUv:me&&_(M.specularColorMap.channel),specularIntensityMapUv:Ue&&_(M.specularIntensityMap.channel),transmissionMapUv:b&&_(M.transmissionMap.channel),thicknessMapUv:P&&_(M.thicknessMap.channel),alphaMapUv:B&&_(M.alphaMap.channel),vertexTangents:!!ue.attributes.tangent&&(Le||ke),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!ue.attributes.color&&ue.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!ue.attributes.uv&&($e||B),fog:!!ee,useFog:M.fog===!0,fogExp2:!!ee&&ee.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ve,skinning:q.isSkinnedMesh===!0,morphTargets:ue.morphAttributes.position!==void 0,morphNormals:ue.morphAttributes.normal!==void 0,morphColors:ue.morphAttributes.color!==void 0,morphTargetsCount:Ne,morphTextureStride:je,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:$e&&M.map.isVideoTexture===!0&&lt.getTransfer(M.map.colorSpace)===ut,decodeVideoTextureEmissive:ce&&M.emissiveMap.isVideoTexture===!0&&lt.getTransfer(M.emissiveMap.colorSpace)===ut,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Pn,flipSided:M.side===Jt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Y&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Y&&M.extensions.multiDraw===!0||be)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return te.vertexUv1s=l.has(1),te.vertexUv2s=l.has(2),te.vertexUv3s=l.has(3),l.clear(),te}function u(M){const E=[];if(M.shaderID?E.push(M.shaderID):(E.push(M.customVertexShaderID),E.push(M.customFragmentShaderID)),M.defines!==void 0)for(const U in M.defines)E.push(U),E.push(M.defines[U]);return M.isRawShaderMaterial===!1&&(T(E,M),S(E,M),E.push(i.outputColorSpace)),E.push(M.customProgramCacheKey),E.join()}function T(M,E){M.push(E.precision),M.push(E.outputColorSpace),M.push(E.envMapMode),M.push(E.envMapCubeUVHeight),M.push(E.mapUv),M.push(E.alphaMapUv),M.push(E.lightMapUv),M.push(E.aoMapUv),M.push(E.bumpMapUv),M.push(E.normalMapUv),M.push(E.displacementMapUv),M.push(E.emissiveMapUv),M.push(E.metalnessMapUv),M.push(E.roughnessMapUv),M.push(E.anisotropyMapUv),M.push(E.clearcoatMapUv),M.push(E.clearcoatNormalMapUv),M.push(E.clearcoatRoughnessMapUv),M.push(E.iridescenceMapUv),M.push(E.iridescenceThicknessMapUv),M.push(E.sheenColorMapUv),M.push(E.sheenRoughnessMapUv),M.push(E.specularMapUv),M.push(E.specularColorMapUv),M.push(E.specularIntensityMapUv),M.push(E.transmissionMapUv),M.push(E.thicknessMapUv),M.push(E.combine),M.push(E.fogExp2),M.push(E.sizeAttenuation),M.push(E.morphTargetsCount),M.push(E.morphAttributeCount),M.push(E.numDirLights),M.push(E.numPointLights),M.push(E.numSpotLights),M.push(E.numSpotLightMaps),M.push(E.numHemiLights),M.push(E.numRectAreaLights),M.push(E.numDirLightShadows),M.push(E.numPointLightShadows),M.push(E.numSpotLightShadows),M.push(E.numSpotLightShadowsWithMaps),M.push(E.numLightProbes),M.push(E.shadowMapType),M.push(E.toneMapping),M.push(E.numClippingPlanes),M.push(E.numClipIntersection),M.push(E.depthPacking)}function S(M,E){o.disableAll(),E.supportsVertexTextures&&o.enable(0),E.instancing&&o.enable(1),E.instancingColor&&o.enable(2),E.instancingMorph&&o.enable(3),E.matcap&&o.enable(4),E.envMap&&o.enable(5),E.normalMapObjectSpace&&o.enable(6),E.normalMapTangentSpace&&o.enable(7),E.clearcoat&&o.enable(8),E.iridescence&&o.enable(9),E.alphaTest&&o.enable(10),E.vertexColors&&o.enable(11),E.vertexAlphas&&o.enable(12),E.vertexUv1s&&o.enable(13),E.vertexUv2s&&o.enable(14),E.vertexUv3s&&o.enable(15),E.vertexTangents&&o.enable(16),E.anisotropy&&o.enable(17),E.alphaHash&&o.enable(18),E.batching&&o.enable(19),E.dispersion&&o.enable(20),E.batchingColor&&o.enable(21),E.gradientMap&&o.enable(22),M.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),M.push(o.mask)}function x(M){const E=v[M.type];let U;if(E){const G=Cn[E];U=vf.clone(G.uniforms)}else U=M.uniforms;return U}function I(M,E){let U;for(let G=0,q=d.length;G<q;G++){const ee=d[G];if(ee.cacheKey===E){U=ee,++U.usedTimes;break}}return U===void 0&&(U=new Yg(i,E,M,a),d.push(U)),U}function C(M){if(--M.usedTimes===0){const E=d.indexOf(M);d[E]=d[d.length-1],d.pop(),M.destroy()}}function L(M){c.remove(M)}function F(){c.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:x,acquireProgram:I,releaseProgram:C,releaseShaderCache:L,programs:d,dispose:F}}function Qg(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function s(r,o,c){i.get(r)[o]=c}function a(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:a}}function ev(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function od(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ld(){const i=[];let e=0;const t=[],n=[],s=[];function a(){e=0,t.length=0,n.length=0,s.length=0}function r(f,p,h,v,_,m){let u=i[e];return u===void 0?(u={id:f.id,object:f,geometry:p,material:h,groupOrder:v,renderOrder:f.renderOrder,z:_,group:m},i[e]=u):(u.id=f.id,u.object=f,u.geometry=p,u.material=h,u.groupOrder=v,u.renderOrder=f.renderOrder,u.z=_,u.group=m),e++,u}function o(f,p,h,v,_,m){const u=r(f,p,h,v,_,m);h.transmission>0?n.push(u):h.transparent===!0?s.push(u):t.push(u)}function c(f,p,h,v,_,m){const u=r(f,p,h,v,_,m);h.transmission>0?n.unshift(u):h.transparent===!0?s.unshift(u):t.unshift(u)}function l(f,p){t.length>1&&t.sort(f||ev),n.length>1&&n.sort(p||od),s.length>1&&s.sort(p||od)}function d(){for(let f=e,p=i.length;f<p;f++){const h=i[f];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:t,transmissive:n,transparent:s,init:a,push:o,unshift:c,finish:d,sort:l}}function tv(){let i=new WeakMap;function e(n,s){const a=i.get(n);let r;return a===void 0?(r=new ld,i.set(n,[r])):s>=a.length?(r=new ld,a.push(r)):r=a[s],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function nv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new K,color:new Xe};break;case"SpotLight":t={position:new K,direction:new K,color:new Xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new K,color:new Xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new K,skyColor:new Xe,groundColor:new Xe};break;case"RectAreaLight":t={color:new Xe,position:new K,halfWidth:new K,halfHeight:new K};break}return i[e.id]=t,t}}}function iv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let sv=0;function av(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function rv(i){const e=new nv,t=iv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new K);const s=new K,a=new vt,r=new vt;function o(l){let d=0,f=0,p=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let h=0,v=0,_=0,m=0,u=0,T=0,S=0,x=0,I=0,C=0,L=0;l.sort(av);for(let M=0,E=l.length;M<E;M++){const U=l[M],G=U.color,q=U.intensity,ee=U.distance,ue=U.shadow&&U.shadow.map?U.shadow.map.texture:null;if(U.isAmbientLight)d+=G.r*q,f+=G.g*q,p+=G.b*q;else if(U.isLightProbe){for(let le=0;le<9;le++)n.probe[le].addScaledVector(U.sh.coefficients[le],q);L++}else if(U.isDirectionalLight){const le=e.get(U);if(le.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){const xe=U.shadow,oe=t.get(U);oe.shadowIntensity=xe.intensity,oe.shadowBias=xe.bias,oe.shadowNormalBias=xe.normalBias,oe.shadowRadius=xe.radius,oe.shadowMapSize=xe.mapSize,n.directionalShadow[h]=oe,n.directionalShadowMap[h]=ue,n.directionalShadowMatrix[h]=U.shadow.matrix,T++}n.directional[h]=le,h++}else if(U.isSpotLight){const le=e.get(U);le.position.setFromMatrixPosition(U.matrixWorld),le.color.copy(G).multiplyScalar(q),le.distance=ee,le.coneCos=Math.cos(U.angle),le.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),le.decay=U.decay,n.spot[_]=le;const xe=U.shadow;if(U.map&&(n.spotLightMap[I]=U.map,I++,xe.updateMatrices(U),U.castShadow&&C++),n.spotLightMatrix[_]=xe.matrix,U.castShadow){const oe=t.get(U);oe.shadowIntensity=xe.intensity,oe.shadowBias=xe.bias,oe.shadowNormalBias=xe.normalBias,oe.shadowRadius=xe.radius,oe.shadowMapSize=xe.mapSize,n.spotShadow[_]=oe,n.spotShadowMap[_]=ue,x++}_++}else if(U.isRectAreaLight){const le=e.get(U);le.color.copy(G).multiplyScalar(q),le.halfWidth.set(U.width*.5,0,0),le.halfHeight.set(0,U.height*.5,0),n.rectArea[m]=le,m++}else if(U.isPointLight){const le=e.get(U);if(le.color.copy(U.color).multiplyScalar(U.intensity),le.distance=U.distance,le.decay=U.decay,U.castShadow){const xe=U.shadow,oe=t.get(U);oe.shadowIntensity=xe.intensity,oe.shadowBias=xe.bias,oe.shadowNormalBias=xe.normalBias,oe.shadowRadius=xe.radius,oe.shadowMapSize=xe.mapSize,oe.shadowCameraNear=xe.camera.near,oe.shadowCameraFar=xe.camera.far,n.pointShadow[v]=oe,n.pointShadowMap[v]=ue,n.pointShadowMatrix[v]=U.shadow.matrix,S++}n.point[v]=le,v++}else if(U.isHemisphereLight){const le=e.get(U);le.skyColor.copy(U.color).multiplyScalar(q),le.groundColor.copy(U.groundColor).multiplyScalar(q),n.hemi[u]=le,u++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=f,n.ambient[2]=p;const F=n.hash;(F.directionalLength!==h||F.pointLength!==v||F.spotLength!==_||F.rectAreaLength!==m||F.hemiLength!==u||F.numDirectionalShadows!==T||F.numPointShadows!==S||F.numSpotShadows!==x||F.numSpotMaps!==I||F.numLightProbes!==L)&&(n.directional.length=h,n.spot.length=_,n.rectArea.length=m,n.point.length=v,n.hemi.length=u,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=T,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=x+I-C,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=L,F.directionalLength=h,F.pointLength=v,F.spotLength=_,F.rectAreaLength=m,F.hemiLength=u,F.numDirectionalShadows=T,F.numPointShadows=S,F.numSpotShadows=x,F.numSpotMaps=I,F.numLightProbes=L,n.version=sv++)}function c(l,d){let f=0,p=0,h=0,v=0,_=0;const m=d.matrixWorldInverse;for(let u=0,T=l.length;u<T;u++){const S=l[u];if(S.isDirectionalLight){const x=n.directional[f];x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),f++}else if(S.isSpotLight){const x=n.spot[h];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),h++}else if(S.isRectAreaLight){const x=n.rectArea[v];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),r.identity(),a.copy(S.matrixWorld),a.premultiply(m),r.extractRotation(a),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(r),x.halfHeight.applyMatrix4(r),v++}else if(S.isPointLight){const x=n.point[p];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(m),p++}else if(S.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:o,setupView:c,state:n}}function cd(i){const e=new rv(i),t=[],n=[];function s(d){l.camera=d,t.length=0,n.length=0}function a(d){t.push(d)}function r(d){n.push(d)}function o(){e.setup(t)}function c(d){e.setupView(t,d)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:a,pushShadow:r}}function ov(i){let e=new WeakMap;function t(s,a=0){const r=e.get(s);let o;return r===void 0?(o=new cd(i),e.set(s,[o])):a>=r.length?(o=new cd(i),r.push(o)):o=r[a],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const lv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function dv(i,e,t){let n=new Gl;const s=new We,a=new We,r=new St,o=new If({depthPacking:Bh}),c=new Nf,l={},d=t.maxTextureSize,f={[yi]:Jt,[Jt]:yi,[Pn]:Pn},p=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:lv,fragmentShader:cv}),h=p.clone();h.defines.HORIZONTAL_PASS=1;const v=new Zt;v.setAttribute("position",new cn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new wt(v,p),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dd;let u=this.type;this.render=function(C,L,F){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;const M=i.getRenderTarget(),E=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),G=i.state;G.setBlending(pi),G.buffers.depth.getReversed()===!0?G.buffers.color.setClear(0,0,0,0):G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const q=u!==jn&&this.type===jn,ee=u===jn&&this.type!==jn;for(let ue=0,le=C.length;ue<le;ue++){const xe=C[ue],oe=xe.shadow;if(oe===void 0){console.warn("THREE.WebGLShadowMap:",xe,"has no shadow.");continue}if(oe.autoUpdate===!1&&oe.needsUpdate===!1)continue;s.copy(oe.mapSize);const Ee=oe.getFrameExtents();if(s.multiply(Ee),a.copy(oe.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(a.x=Math.floor(d/Ee.x),s.x=a.x*Ee.x,oe.mapSize.x=a.x),s.y>d&&(a.y=Math.floor(d/Ee.y),s.y=a.y*Ee.y,oe.mapSize.y=a.y)),oe.map===null||q===!0||ee===!0){const Ne=this.type!==jn?{minFilter:ln,magFilter:ln}:{};oe.map!==null&&oe.map.dispose(),oe.map=new bi(s.x,s.y,Ne),oe.map.texture.name=xe.name+".shadowMap",oe.camera.updateProjectionMatrix()}i.setRenderTarget(oe.map),i.clear();const Te=oe.getViewportCount();for(let Ne=0;Ne<Te;Ne++){const je=oe.getViewport(Ne);r.set(a.x*je.x,a.y*je.y,a.x*je.z,a.y*je.w),G.viewport(r),oe.updateMatrices(xe,Ne),n=oe.getFrustum(),x(L,F,oe.camera,xe,this.type)}oe.isPointLightShadow!==!0&&this.type===jn&&T(oe,F),oe.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(M,E,U)};function T(C,L){const F=e.update(_);p.defines.VSM_SAMPLES!==C.blurSamples&&(p.defines.VSM_SAMPLES=C.blurSamples,h.defines.VSM_SAMPLES=C.blurSamples,p.needsUpdate=!0,h.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new bi(s.x,s.y)),p.uniforms.shadow_pass.value=C.map.texture,p.uniforms.resolution.value=C.mapSize,p.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(L,null,F,p,_,null),h.uniforms.shadow_pass.value=C.mapPass.texture,h.uniforms.resolution.value=C.mapSize,h.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(L,null,F,h,_,null)}function S(C,L,F,M){let E=null;const U=F.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(U!==void 0)E=U;else if(E=F.isPointLight===!0?c:o,i.localClippingEnabled&&L.clipShadows===!0&&Array.isArray(L.clippingPlanes)&&L.clippingPlanes.length!==0||L.displacementMap&&L.displacementScale!==0||L.alphaMap&&L.alphaTest>0||L.map&&L.alphaTest>0||L.alphaToCoverage===!0){const G=E.uuid,q=L.uuid;let ee=l[G];ee===void 0&&(ee={},l[G]=ee);let ue=ee[q];ue===void 0&&(ue=E.clone(),ee[q]=ue,L.addEventListener("dispose",I)),E=ue}if(E.visible=L.visible,E.wireframe=L.wireframe,M===jn?E.side=L.shadowSide!==null?L.shadowSide:L.side:E.side=L.shadowSide!==null?L.shadowSide:f[L.side],E.alphaMap=L.alphaMap,E.alphaTest=L.alphaToCoverage===!0?.5:L.alphaTest,E.map=L.map,E.clipShadows=L.clipShadows,E.clippingPlanes=L.clippingPlanes,E.clipIntersection=L.clipIntersection,E.displacementMap=L.displacementMap,E.displacementScale=L.displacementScale,E.displacementBias=L.displacementBias,E.wireframeLinewidth=L.wireframeLinewidth,E.linewidth=L.linewidth,F.isPointLight===!0&&E.isMeshDistanceMaterial===!0){const G=i.properties.get(E);G.light=F}return E}function x(C,L,F,M,E){if(C.visible===!1)return;if(C.layers.test(L.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&E===jn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,C.matrixWorld);const q=e.update(C),ee=C.material;if(Array.isArray(ee)){const ue=q.groups;for(let le=0,xe=ue.length;le<xe;le++){const oe=ue[le],Ee=ee[oe.materialIndex];if(Ee&&Ee.visible){const Te=S(C,Ee,M,E);C.onBeforeShadow(i,C,L,F,q,Te,oe),i.renderBufferDirect(F,null,q,Te,C,oe),C.onAfterShadow(i,C,L,F,q,Te,oe)}}}else if(ee.visible){const ue=S(C,ee,M,E);C.onBeforeShadow(i,C,L,F,q,ue,null),i.renderBufferDirect(F,null,q,ue,C,null),C.onAfterShadow(i,C,L,F,q,ue,null)}}const G=C.children;for(let q=0,ee=G.length;q<ee;q++)x(G[q],L,F,M,E)}function I(C){C.target.removeEventListener("dispose",I);for(const F in l){const M=l[F],E=C.target.uuid;E in M&&(M[E].dispose(),delete M[E])}}}const uv={[Io]:No,[Uo]:Oo,[Fo]:Bo,[ws]:ko,[No]:Io,[Oo]:Uo,[Bo]:Fo,[ko]:ws};function hv(i,e){function t(){let b=!1;const P=new St;let D=null;const B=new St(0,0,0,0);return{setMask:function(O){D!==O&&!b&&(i.colorMask(O,O,O,O),D=O)},setLocked:function(O){b=O},setClear:function(O,R,Y,he,te){te===!0&&(O*=he,R*=he,Y*=he),P.set(O,R,Y,he),B.equals(P)===!1&&(i.clearColor(O,R,Y,he),B.copy(P))},reset:function(){b=!1,D=null,B.set(-1,0,0,0)}}}function n(){let b=!1,P=!1,D=null,B=null,O=null;return{setReversed:function(R){if(P!==R){const Y=e.get("EXT_clip_control");R?Y.clipControlEXT(Y.LOWER_LEFT_EXT,Y.ZERO_TO_ONE_EXT):Y.clipControlEXT(Y.LOWER_LEFT_EXT,Y.NEGATIVE_ONE_TO_ONE_EXT),P=R;const he=O;O=null,this.setClear(he)}},getReversed:function(){return P},setTest:function(R){R?ge(i.DEPTH_TEST):ve(i.DEPTH_TEST)},setMask:function(R){D!==R&&!b&&(i.depthMask(R),D=R)},setFunc:function(R){if(P&&(R=uv[R]),B!==R){switch(R){case Io:i.depthFunc(i.NEVER);break;case No:i.depthFunc(i.ALWAYS);break;case Uo:i.depthFunc(i.LESS);break;case ws:i.depthFunc(i.LEQUAL);break;case Fo:i.depthFunc(i.EQUAL);break;case ko:i.depthFunc(i.GEQUAL);break;case Oo:i.depthFunc(i.GREATER);break;case Bo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}B=R}},setLocked:function(R){b=R},setClear:function(R){O!==R&&(P&&(R=1-R),i.clearDepth(R),O=R)},reset:function(){b=!1,D=null,B=null,O=null,P=!1}}}function s(){let b=!1,P=null,D=null,B=null,O=null,R=null,Y=null,he=null,te=null;return{setTest:function(re){b||(re?ge(i.STENCIL_TEST):ve(i.STENCIL_TEST))},setMask:function(re){P!==re&&!b&&(i.stencilMask(re),P=re)},setFunc:function(re,De,Ae){(D!==re||B!==De||O!==Ae)&&(i.stencilFunc(re,De,Ae),D=re,B=De,O=Ae)},setOp:function(re,De,Ae){(R!==re||Y!==De||he!==Ae)&&(i.stencilOp(re,De,Ae),R=re,Y=De,he=Ae)},setLocked:function(re){b=re},setClear:function(re){te!==re&&(i.clearStencil(re),te=re)},reset:function(){b=!1,P=null,D=null,B=null,O=null,R=null,Y=null,he=null,te=null}}}const a=new t,r=new n,o=new s,c=new WeakMap,l=new WeakMap;let d={},f={},p=new WeakMap,h=[],v=null,_=!1,m=null,u=null,T=null,S=null,x=null,I=null,C=null,L=new Xe(0,0,0),F=0,M=!1,E=null,U=null,G=null,q=null,ee=null;const ue=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let le=!1,xe=0;const oe=i.getParameter(i.VERSION);oe.indexOf("WebGL")!==-1?(xe=parseFloat(/^WebGL (\d)/.exec(oe)[1]),le=xe>=1):oe.indexOf("OpenGL ES")!==-1&&(xe=parseFloat(/^OpenGL ES (\d)/.exec(oe)[1]),le=xe>=2);let Ee=null,Te={};const Ne=i.getParameter(i.SCISSOR_BOX),je=i.getParameter(i.VIEWPORT),st=new St().fromArray(Ne),at=new St().fromArray(je);function rt(b,P,D,B){const O=new Uint8Array(4),R=i.createTexture();i.bindTexture(b,R),i.texParameteri(b,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(b,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Y=0;Y<D;Y++)b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY?i.texImage3D(P,0,i.RGBA,1,1,B,0,i.RGBA,i.UNSIGNED_BYTE,O):i.texImage2D(P+Y,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,O);return R}const fe={};fe[i.TEXTURE_2D]=rt(i.TEXTURE_2D,i.TEXTURE_2D,1),fe[i.TEXTURE_CUBE_MAP]=rt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[i.TEXTURE_2D_ARRAY]=rt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),fe[i.TEXTURE_3D]=rt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),r.setFunc(ws),Oe(!1),Le(lc),ge(i.CULL_FACE),Ge(pi);function ge(b){d[b]!==!0&&(i.enable(b),d[b]=!0)}function ve(b){d[b]!==!1&&(i.disable(b),d[b]=!1)}function _e(b,P){return f[b]!==P?(i.bindFramebuffer(b,P),f[b]=P,b===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=P),b===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=P),!0):!1}function be(b,P){let D=h,B=!1;if(b){D=p.get(P),D===void 0&&(D=[],p.set(P,D));const O=b.textures;if(D.length!==O.length||D[0]!==i.COLOR_ATTACHMENT0){for(let R=0,Y=O.length;R<Y;R++)D[R]=i.COLOR_ATTACHMENT0+R;D.length=O.length,B=!0}}else D[0]!==i.BACK&&(D[0]=i.BACK,B=!0);B&&i.drawBuffers(D)}function $e(b){return v!==b?(i.useProgram(b),v=b,!0):!1}const et={[Di]:i.FUNC_ADD,[uh]:i.FUNC_SUBTRACT,[hh]:i.FUNC_REVERSE_SUBTRACT};et[fh]=i.MIN,et[ph]=i.MAX;const N={[mh]:i.ZERO,[gh]:i.ONE,[vh]:i.SRC_COLOR,[Lo]:i.SRC_ALPHA,[Mh]:i.SRC_ALPHA_SATURATE,[xh]:i.DST_COLOR,[yh]:i.DST_ALPHA,[_h]:i.ONE_MINUS_SRC_COLOR,[Do]:i.ONE_MINUS_SRC_ALPHA,[Sh]:i.ONE_MINUS_DST_COLOR,[bh]:i.ONE_MINUS_DST_ALPHA,[Eh]:i.CONSTANT_COLOR,[wh]:i.ONE_MINUS_CONSTANT_COLOR,[Th]:i.CONSTANT_ALPHA,[Ah]:i.ONE_MINUS_CONSTANT_ALPHA};function Ge(b,P,D,B,O,R,Y,he,te,re){if(b===pi){_===!0&&(ve(i.BLEND),_=!1);return}if(_===!1&&(ge(i.BLEND),_=!0),b!==dh){if(b!==m||re!==M){if((u!==Di||x!==Di)&&(i.blendEquation(i.FUNC_ADD),u=Di,x=Di),re)switch(b){case _s:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case cc:i.blendFunc(i.ONE,i.ONE);break;case dc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case uc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",b);break}else switch(b){case _s:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case cc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case dc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case uc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",b);break}T=null,S=null,I=null,C=null,L.set(0,0,0),F=0,m=b,M=re}return}O=O||P,R=R||D,Y=Y||B,(P!==u||O!==x)&&(i.blendEquationSeparate(et[P],et[O]),u=P,x=O),(D!==T||B!==S||R!==I||Y!==C)&&(i.blendFuncSeparate(N[D],N[B],N[R],N[Y]),T=D,S=B,I=R,C=Y),(he.equals(L)===!1||te!==F)&&(i.blendColor(he.r,he.g,he.b,te),L.copy(he),F=te),m=b,M=!1}function Re(b,P){b.side===Pn?ve(i.CULL_FACE):ge(i.CULL_FACE);let D=b.side===Jt;P&&(D=!D),Oe(D),b.blending===_s&&b.transparent===!1?Ge(pi):Ge(b.blending,b.blendEquation,b.blendSrc,b.blendDst,b.blendEquationAlpha,b.blendSrcAlpha,b.blendDstAlpha,b.blendColor,b.blendAlpha,b.premultipliedAlpha),r.setFunc(b.depthFunc),r.setTest(b.depthTest),r.setMask(b.depthWrite),a.setMask(b.colorWrite);const B=b.stencilWrite;o.setTest(B),B&&(o.setMask(b.stencilWriteMask),o.setFunc(b.stencilFunc,b.stencilRef,b.stencilFuncMask),o.setOp(b.stencilFail,b.stencilZFail,b.stencilZPass)),ce(b.polygonOffset,b.polygonOffsetFactor,b.polygonOffsetUnits),b.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):ve(i.SAMPLE_ALPHA_TO_COVERAGE)}function Oe(b){E!==b&&(b?i.frontFace(i.CW):i.frontFace(i.CCW),E=b)}function Le(b){b!==oh?(ge(i.CULL_FACE),b!==U&&(b===lc?i.cullFace(i.BACK):b===lh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ve(i.CULL_FACE),U=b}function pt(b){b!==G&&(le&&i.lineWidth(b),G=b)}function ce(b,P,D){b?(ge(i.POLYGON_OFFSET_FILL),(q!==P||ee!==D)&&(i.polygonOffset(P,D),q=P,ee=D)):ve(i.POLYGON_OFFSET_FILL)}function Se(b){b?ge(i.SCISSOR_TEST):ve(i.SCISSOR_TEST)}function Fe(b){b===void 0&&(b=i.TEXTURE0+ue-1),Ee!==b&&(i.activeTexture(b),Ee=b)}function ke(b,P,D){D===void 0&&(Ee===null?D=i.TEXTURE0+ue-1:D=Ee);let B=Te[D];B===void 0&&(B={type:void 0,texture:void 0},Te[D]=B),(B.type!==b||B.texture!==P)&&(Ee!==D&&(i.activeTexture(D),Ee=D),i.bindTexture(b,P||fe[b]),B.type=b,B.texture=P)}function w(){const b=Te[Ee];b!==void 0&&b.type!==void 0&&(i.bindTexture(b.type,null),b.type=void 0,b.texture=void 0)}function y(){try{i.compressedTexImage2D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function $(){try{i.compressedTexImage3D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function W(){try{i.texSubImage2D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function ie(){try{i.texSubImage3D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function z(){try{i.compressedTexSubImage2D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function H(){try{i.compressedTexSubImage3D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function k(){try{i.texStorage2D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function J(){try{i.texStorage3D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function Q(){try{i.texImage2D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function j(){try{i.texImage3D(...arguments)}catch(b){console.error("THREE.WebGLState:",b)}}function Z(b){st.equals(b)===!1&&(i.scissor(b.x,b.y,b.z,b.w),st.copy(b))}function pe(b){at.equals(b)===!1&&(i.viewport(b.x,b.y,b.z,b.w),at.copy(b))}function de(b,P){let D=l.get(P);D===void 0&&(D=new WeakMap,l.set(P,D));let B=D.get(b);B===void 0&&(B=i.getUniformBlockIndex(P,b.name),D.set(b,B))}function me(b,P){const B=l.get(P).get(b);c.get(P)!==B&&(i.uniformBlockBinding(P,B,b.__bindingPointIndex),c.set(P,B))}function Ue(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},Ee=null,Te={},f={},p=new WeakMap,h=[],v=null,_=!1,m=null,u=null,T=null,S=null,x=null,I=null,C=null,L=new Xe(0,0,0),F=0,M=!1,E=null,U=null,G=null,q=null,ee=null,st.set(0,0,i.canvas.width,i.canvas.height),at.set(0,0,i.canvas.width,i.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:ge,disable:ve,bindFramebuffer:_e,drawBuffers:be,useProgram:$e,setBlending:Ge,setMaterial:Re,setFlipSided:Oe,setCullFace:Le,setLineWidth:pt,setPolygonOffset:ce,setScissorTest:Se,activeTexture:Fe,bindTexture:ke,unbindTexture:w,compressedTexImage2D:y,compressedTexImage3D:$,texImage2D:Q,texImage3D:j,updateUBOMapping:de,uniformBlockBinding:me,texStorage2D:k,texStorage3D:J,texSubImage2D:W,texSubImage3D:ie,compressedTexSubImage2D:z,compressedTexSubImage3D:H,scissor:Z,viewport:pe,reset:Ue}}function fv(i,e,t,n,s,a,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new We,d=new WeakMap;let f;const p=new WeakMap;let h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(w,y){return h?new OffscreenCanvas(w,y):dr("canvas")}function _(w,y,$){let W=1;const ie=ke(w);if((ie.width>$||ie.height>$)&&(W=$/Math.max(ie.width,ie.height)),W<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const z=Math.floor(W*ie.width),H=Math.floor(W*ie.height);f===void 0&&(f=v(z,H));const k=y?v(z,H):f;return k.width=z,k.height=H,k.getContext("2d").drawImage(w,0,0,z,H),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+z+"x"+H+")."),k}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),w;return w}function m(w){return w.generateMipmaps}function u(w){i.generateMipmap(w)}function T(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(w,y,$,W,ie=!1){if(w!==null){if(i[w]!==void 0)return i[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let z=y;if(y===i.RED&&($===i.FLOAT&&(z=i.R32F),$===i.HALF_FLOAT&&(z=i.R16F),$===i.UNSIGNED_BYTE&&(z=i.R8)),y===i.RED_INTEGER&&($===i.UNSIGNED_BYTE&&(z=i.R8UI),$===i.UNSIGNED_SHORT&&(z=i.R16UI),$===i.UNSIGNED_INT&&(z=i.R32UI),$===i.BYTE&&(z=i.R8I),$===i.SHORT&&(z=i.R16I),$===i.INT&&(z=i.R32I)),y===i.RG&&($===i.FLOAT&&(z=i.RG32F),$===i.HALF_FLOAT&&(z=i.RG16F),$===i.UNSIGNED_BYTE&&(z=i.RG8)),y===i.RG_INTEGER&&($===i.UNSIGNED_BYTE&&(z=i.RG8UI),$===i.UNSIGNED_SHORT&&(z=i.RG16UI),$===i.UNSIGNED_INT&&(z=i.RG32UI),$===i.BYTE&&(z=i.RG8I),$===i.SHORT&&(z=i.RG16I),$===i.INT&&(z=i.RG32I)),y===i.RGB_INTEGER&&($===i.UNSIGNED_BYTE&&(z=i.RGB8UI),$===i.UNSIGNED_SHORT&&(z=i.RGB16UI),$===i.UNSIGNED_INT&&(z=i.RGB32UI),$===i.BYTE&&(z=i.RGB8I),$===i.SHORT&&(z=i.RGB16I),$===i.INT&&(z=i.RGB32I)),y===i.RGBA_INTEGER&&($===i.UNSIGNED_BYTE&&(z=i.RGBA8UI),$===i.UNSIGNED_SHORT&&(z=i.RGBA16UI),$===i.UNSIGNED_INT&&(z=i.RGBA32UI),$===i.BYTE&&(z=i.RGBA8I),$===i.SHORT&&(z=i.RGBA16I),$===i.INT&&(z=i.RGBA32I)),y===i.RGB&&($===i.UNSIGNED_INT_5_9_9_9_REV&&(z=i.RGB9_E5),$===i.UNSIGNED_INT_10F_11F_11F_REV&&(z=i.R11F_G11F_B10F)),y===i.RGBA){const H=ie?lr:lt.getTransfer(W);$===i.FLOAT&&(z=i.RGBA32F),$===i.HALF_FLOAT&&(z=i.RGBA16F),$===i.UNSIGNED_BYTE&&(z=H===ut?i.SRGB8_ALPHA8:i.RGBA8),$===i.UNSIGNED_SHORT_4_4_4_4&&(z=i.RGBA4),$===i.UNSIGNED_SHORT_5_5_5_1&&(z=i.RGB5_A1)}return(z===i.R16F||z===i.R32F||z===i.RG16F||z===i.RG32F||z===i.RGBA16F||z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),z}function x(w,y){let $;return w?y===null||y===zi||y===ia?$=i.DEPTH24_STENCIL8:y===Un?$=i.DEPTH32F_STENCIL8:y===na&&($=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===zi||y===ia?$=i.DEPTH_COMPONENT24:y===Un?$=i.DEPTH_COMPONENT32F:y===na&&($=i.DEPTH_COMPONENT16),$}function I(w,y){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==ln&&w.minFilter!==Nn?Math.log2(Math.max(y.width,y.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?y.mipmaps.length:1}function C(w){const y=w.target;y.removeEventListener("dispose",C),F(y),y.isVideoTexture&&d.delete(y)}function L(w){const y=w.target;y.removeEventListener("dispose",L),E(y)}function F(w){const y=n.get(w);if(y.__webglInit===void 0)return;const $=w.source,W=p.get($);if(W){const ie=W[y.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&M(w),Object.keys(W).length===0&&p.delete($)}n.remove(w)}function M(w){const y=n.get(w);i.deleteTexture(y.__webglTexture);const $=w.source,W=p.get($);delete W[y.__cacheKey],r.memory.textures--}function E(w){const y=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(y.__webglFramebuffer[W]))for(let ie=0;ie<y.__webglFramebuffer[W].length;ie++)i.deleteFramebuffer(y.__webglFramebuffer[W][ie]);else i.deleteFramebuffer(y.__webglFramebuffer[W]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[W])}else{if(Array.isArray(y.__webglFramebuffer))for(let W=0;W<y.__webglFramebuffer.length;W++)i.deleteFramebuffer(y.__webglFramebuffer[W]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let W=0;W<y.__webglColorRenderbuffer.length;W++)y.__webglColorRenderbuffer[W]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[W]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const $=w.textures;for(let W=0,ie=$.length;W<ie;W++){const z=n.get($[W]);z.__webglTexture&&(i.deleteTexture(z.__webglTexture),r.memory.textures--),n.remove($[W])}n.remove(w)}let U=0;function G(){U=0}function q(){const w=U;return w>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),U+=1,w}function ee(w){const y=[];return y.push(w.wrapS),y.push(w.wrapT),y.push(w.wrapR||0),y.push(w.magFilter),y.push(w.minFilter),y.push(w.anisotropy),y.push(w.internalFormat),y.push(w.format),y.push(w.type),y.push(w.generateMipmaps),y.push(w.premultiplyAlpha),y.push(w.flipY),y.push(w.unpackAlignment),y.push(w.colorSpace),y.join()}function ue(w,y){const $=n.get(w);if(w.isVideoTexture&&Se(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&$.__version!==w.version){const W=w.image;if(W===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{fe($,w,y);return}}else w.isExternalTexture&&($.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,$.__webglTexture,i.TEXTURE0+y)}function le(w,y){const $=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&$.__version!==w.version){fe($,w,y);return}t.bindTexture(i.TEXTURE_2D_ARRAY,$.__webglTexture,i.TEXTURE0+y)}function xe(w,y){const $=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&$.__version!==w.version){fe($,w,y);return}t.bindTexture(i.TEXTURE_3D,$.__webglTexture,i.TEXTURE0+y)}function oe(w,y){const $=n.get(w);if(w.version>0&&$.__version!==w.version){ge($,w,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture,i.TEXTURE0+y)}const Ee={[Go]:i.REPEAT,[Ui]:i.CLAMP_TO_EDGE,[Ho]:i.MIRRORED_REPEAT},Te={[ln]:i.NEAREST,[kh]:i.NEAREST_MIPMAP_NEAREST,[ba]:i.NEAREST_MIPMAP_LINEAR,[Nn]:i.LINEAR,[Or]:i.LINEAR_MIPMAP_NEAREST,[Fi]:i.LINEAR_MIPMAP_LINEAR},Ne={[$h]:i.NEVER,[Xh]:i.ALWAYS,[Gh]:i.LESS,[$d]:i.LEQUAL,[Hh]:i.EQUAL,[qh]:i.GEQUAL,[Vh]:i.GREATER,[Wh]:i.NOTEQUAL};function je(w,y){if(y.type===Un&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===Nn||y.magFilter===Or||y.magFilter===ba||y.magFilter===Fi||y.minFilter===Nn||y.minFilter===Or||y.minFilter===ba||y.minFilter===Fi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,Ee[y.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,Ee[y.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,Ee[y.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,Te[y.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,Te[y.minFilter]),y.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,Ne[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===ln||y.minFilter!==ba&&y.minFilter!==Fi||y.type===Un&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function st(w,y){let $=!1;w.__webglInit===void 0&&(w.__webglInit=!0,y.addEventListener("dispose",C));const W=y.source;let ie=p.get(W);ie===void 0&&(ie={},p.set(W,ie));const z=ee(y);if(z!==w.__cacheKey){ie[z]===void 0&&(ie[z]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,$=!0),ie[z].usedTimes++;const H=ie[w.__cacheKey];H!==void 0&&(ie[w.__cacheKey].usedTimes--,H.usedTimes===0&&M(y)),w.__cacheKey=z,w.__webglTexture=ie[z].texture}return $}function at(w,y,$){return Math.floor(Math.floor(w/$)/y)}function rt(w,y,$,W){const z=w.updateRanges;if(z.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,$,W,y.data);else{z.sort((j,Z)=>j.start-Z.start);let H=0;for(let j=1;j<z.length;j++){const Z=z[H],pe=z[j],de=Z.start+Z.count,me=at(pe.start,y.width,4),Ue=at(Z.start,y.width,4);pe.start<=de+1&&me===Ue&&at(pe.start+pe.count-1,y.width,4)===me?Z.count=Math.max(Z.count,pe.start+pe.count-Z.start):(++H,z[H]=pe)}z.length=H+1;const k=i.getParameter(i.UNPACK_ROW_LENGTH),J=i.getParameter(i.UNPACK_SKIP_PIXELS),Q=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let j=0,Z=z.length;j<Z;j++){const pe=z[j],de=Math.floor(pe.start/4),me=Math.ceil(pe.count/4),Ue=de%y.width,b=Math.floor(de/y.width),P=me,D=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ue),i.pixelStorei(i.UNPACK_SKIP_ROWS,b),t.texSubImage2D(i.TEXTURE_2D,0,Ue,b,P,D,$,W,y.data)}w.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,k),i.pixelStorei(i.UNPACK_SKIP_PIXELS,J),i.pixelStorei(i.UNPACK_SKIP_ROWS,Q)}}function fe(w,y,$){let W=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(W=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(W=i.TEXTURE_3D);const ie=st(w,y),z=y.source;t.bindTexture(W,w.__webglTexture,i.TEXTURE0+$);const H=n.get(z);if(z.version!==H.__version||ie===!0){t.activeTexture(i.TEXTURE0+$);const k=lt.getPrimaries(lt.workingColorSpace),J=y.colorSpace===ci?null:lt.getPrimaries(y.colorSpace),Q=y.colorSpace===ci||k===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let j=_(y.image,!1,s.maxTextureSize);j=Fe(y,j);const Z=a.convert(y.format,y.colorSpace),pe=a.convert(y.type);let de=S(y.internalFormat,Z,pe,y.colorSpace,y.isVideoTexture);je(W,y);let me;const Ue=y.mipmaps,b=y.isVideoTexture!==!0,P=H.__version===void 0||ie===!0,D=z.dataReady,B=I(y,j);if(y.isDepthTexture)de=x(y.format===aa,y.type),P&&(b?t.texStorage2D(i.TEXTURE_2D,1,de,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,de,j.width,j.height,0,Z,pe,null));else if(y.isDataTexture)if(Ue.length>0){b&&P&&t.texStorage2D(i.TEXTURE_2D,B,de,Ue[0].width,Ue[0].height);for(let O=0,R=Ue.length;O<R;O++)me=Ue[O],b?D&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,me.width,me.height,Z,pe,me.data):t.texImage2D(i.TEXTURE_2D,O,de,me.width,me.height,0,Z,pe,me.data);y.generateMipmaps=!1}else b?(P&&t.texStorage2D(i.TEXTURE_2D,B,de,j.width,j.height),D&&rt(y,j,Z,pe)):t.texImage2D(i.TEXTURE_2D,0,de,j.width,j.height,0,Z,pe,j.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){b&&P&&t.texStorage3D(i.TEXTURE_2D_ARRAY,B,de,Ue[0].width,Ue[0].height,j.depth);for(let O=0,R=Ue.length;O<R;O++)if(me=Ue[O],y.format!==wn)if(Z!==null)if(b){if(D)if(y.layerUpdates.size>0){const Y=Bc(me.width,me.height,y.format,y.type);for(const he of y.layerUpdates){const te=me.data.subarray(he*Y/me.data.BYTES_PER_ELEMENT,(he+1)*Y/me.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,he,me.width,me.height,1,Z,te)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,0,me.width,me.height,j.depth,Z,me.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,O,de,me.width,me.height,j.depth,0,me.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else b?D&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,0,me.width,me.height,j.depth,Z,pe,me.data):t.texImage3D(i.TEXTURE_2D_ARRAY,O,de,me.width,me.height,j.depth,0,Z,pe,me.data)}else{b&&P&&t.texStorage2D(i.TEXTURE_2D,B,de,Ue[0].width,Ue[0].height);for(let O=0,R=Ue.length;O<R;O++)me=Ue[O],y.format!==wn?Z!==null?b?D&&t.compressedTexSubImage2D(i.TEXTURE_2D,O,0,0,me.width,me.height,Z,me.data):t.compressedTexImage2D(i.TEXTURE_2D,O,de,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):b?D&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,me.width,me.height,Z,pe,me.data):t.texImage2D(i.TEXTURE_2D,O,de,me.width,me.height,0,Z,pe,me.data)}else if(y.isDataArrayTexture)if(b){if(P&&t.texStorage3D(i.TEXTURE_2D_ARRAY,B,de,j.width,j.height,j.depth),D)if(y.layerUpdates.size>0){const O=Bc(j.width,j.height,y.format,y.type);for(const R of y.layerUpdates){const Y=j.data.subarray(R*O/j.data.BYTES_PER_ELEMENT,(R+1)*O/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,R,j.width,j.height,1,Z,pe,Y)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,Z,pe,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,de,j.width,j.height,j.depth,0,Z,pe,j.data);else if(y.isData3DTexture)b?(P&&t.texStorage3D(i.TEXTURE_3D,B,de,j.width,j.height,j.depth),D&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,Z,pe,j.data)):t.texImage3D(i.TEXTURE_3D,0,de,j.width,j.height,j.depth,0,Z,pe,j.data);else if(y.isFramebufferTexture){if(P)if(b)t.texStorage2D(i.TEXTURE_2D,B,de,j.width,j.height);else{let O=j.width,R=j.height;for(let Y=0;Y<B;Y++)t.texImage2D(i.TEXTURE_2D,Y,de,O,R,0,Z,pe,null),O>>=1,R>>=1}}else if(Ue.length>0){if(b&&P){const O=ke(Ue[0]);t.texStorage2D(i.TEXTURE_2D,B,de,O.width,O.height)}for(let O=0,R=Ue.length;O<R;O++)me=Ue[O],b?D&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,Z,pe,me):t.texImage2D(i.TEXTURE_2D,O,de,Z,pe,me);y.generateMipmaps=!1}else if(b){if(P){const O=ke(j);t.texStorage2D(i.TEXTURE_2D,B,de,O.width,O.height)}D&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Z,pe,j)}else t.texImage2D(i.TEXTURE_2D,0,de,Z,pe,j);m(y)&&u(W),H.__version=z.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function ge(w,y,$){if(y.image.length!==6)return;const W=st(w,y),ie=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+$);const z=n.get(ie);if(ie.version!==z.__version||W===!0){t.activeTexture(i.TEXTURE0+$);const H=lt.getPrimaries(lt.workingColorSpace),k=y.colorSpace===ci?null:lt.getPrimaries(y.colorSpace),J=y.colorSpace===ci||H===k?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);const Q=y.isCompressedTexture||y.image[0].isCompressedTexture,j=y.image[0]&&y.image[0].isDataTexture,Z=[];for(let R=0;R<6;R++)!Q&&!j?Z[R]=_(y.image[R],!0,s.maxCubemapSize):Z[R]=j?y.image[R].image:y.image[R],Z[R]=Fe(y,Z[R]);const pe=Z[0],de=a.convert(y.format,y.colorSpace),me=a.convert(y.type),Ue=S(y.internalFormat,de,me,y.colorSpace),b=y.isVideoTexture!==!0,P=z.__version===void 0||W===!0,D=ie.dataReady;let B=I(y,pe);je(i.TEXTURE_CUBE_MAP,y);let O;if(Q){b&&P&&t.texStorage2D(i.TEXTURE_CUBE_MAP,B,Ue,pe.width,pe.height);for(let R=0;R<6;R++){O=Z[R].mipmaps;for(let Y=0;Y<O.length;Y++){const he=O[Y];y.format!==wn?de!==null?b?D&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y,0,0,he.width,he.height,de,he.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y,Ue,he.width,he.height,0,he.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):b?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y,0,0,he.width,he.height,de,me,he.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y,Ue,he.width,he.height,0,de,me,he.data)}}}else{if(O=y.mipmaps,b&&P){O.length>0&&B++;const R=ke(Z[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,B,Ue,R.width,R.height)}for(let R=0;R<6;R++)if(j){b?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0,0,0,Z[R].width,Z[R].height,de,me,Z[R].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0,Ue,Z[R].width,Z[R].height,0,de,me,Z[R].data);for(let Y=0;Y<O.length;Y++){const te=O[Y].image[R].image;b?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y+1,0,0,te.width,te.height,de,me,te.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y+1,Ue,te.width,te.height,0,de,me,te.data)}}else{b?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0,0,0,de,me,Z[R]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0,Ue,de,me,Z[R]);for(let Y=0;Y<O.length;Y++){const he=O[Y];b?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y+1,0,0,de,me,he.image[R]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Y+1,Ue,de,me,he.image[R])}}}m(y)&&u(i.TEXTURE_CUBE_MAP),z.__version=ie.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function ve(w,y,$,W,ie,z){const H=a.convert($.format,$.colorSpace),k=a.convert($.type),J=S($.internalFormat,H,k,$.colorSpace),Q=n.get(y),j=n.get($);if(j.__renderTarget=y,!Q.__hasExternalTextures){const Z=Math.max(1,y.width>>z),pe=Math.max(1,y.height>>z);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,z,J,Z,pe,y.depth,0,H,k,null):t.texImage2D(ie,z,J,Z,pe,0,H,k,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),ce(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,W,ie,j.__webglTexture,0,pt(y)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,W,ie,j.__webglTexture,z),t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(w,y,$){if(i.bindRenderbuffer(i.RENDERBUFFER,w),y.depthBuffer){const W=y.depthTexture,ie=W&&W.isDepthTexture?W.type:null,z=x(y.stencilBuffer,ie),H=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,k=pt(y);ce(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,k,z,y.width,y.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,k,z,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,z,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,H,i.RENDERBUFFER,w)}else{const W=y.textures;for(let ie=0;ie<W.length;ie++){const z=W[ie],H=a.convert(z.format,z.colorSpace),k=a.convert(z.type),J=S(z.internalFormat,H,k,z.colorSpace),Q=pt(y);$&&ce(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,J,y.width,y.height):ce(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Q,J,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,J,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function be(w,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const W=n.get(y.depthTexture);W.__renderTarget=y,(!W.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),ue(y.depthTexture,0);const ie=W.__webglTexture,z=pt(y);if(y.depthTexture.format===sa)ce(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(y.depthTexture.format===aa)ce(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function $e(w){const y=n.get(w),$=w.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==w.depthTexture){const W=w.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),W){const ie=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,W.removeEventListener("dispose",ie)};W.addEventListener("dispose",ie),y.__depthDisposeCallback=ie}y.__boundDepthTexture=W}if(w.depthTexture&&!y.__autoAllocateDepthBuffer){if($)throw new Error("target.depthTexture not supported in Cube render targets");const W=w.texture.mipmaps;W&&W.length>0?be(y.__webglFramebuffer[0],w):be(y.__webglFramebuffer,w)}else if($){y.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[W]),y.__webglDepthbuffer[W]===void 0)y.__webglDepthbuffer[W]=i.createRenderbuffer(),_e(y.__webglDepthbuffer[W],w,!1);else{const ie=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,z=y.__webglDepthbuffer[W];i.bindRenderbuffer(i.RENDERBUFFER,z),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,z)}}else{const W=w.texture.mipmaps;if(W&&W.length>0?t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),_e(y.__webglDepthbuffer,w,!1);else{const ie=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,z=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,z),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,z)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function et(w,y,$){const W=n.get(w);y!==void 0&&ve(W.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),$!==void 0&&$e(w)}function N(w){const y=w.texture,$=n.get(w),W=n.get(y);w.addEventListener("dispose",L);const ie=w.textures,z=w.isWebGLCubeRenderTarget===!0,H=ie.length>1;if(H||(W.__webglTexture===void 0&&(W.__webglTexture=i.createTexture()),W.__version=y.version,r.memory.textures++),z){$.__webglFramebuffer=[];for(let k=0;k<6;k++)if(y.mipmaps&&y.mipmaps.length>0){$.__webglFramebuffer[k]=[];for(let J=0;J<y.mipmaps.length;J++)$.__webglFramebuffer[k][J]=i.createFramebuffer()}else $.__webglFramebuffer[k]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){$.__webglFramebuffer=[];for(let k=0;k<y.mipmaps.length;k++)$.__webglFramebuffer[k]=i.createFramebuffer()}else $.__webglFramebuffer=i.createFramebuffer();if(H)for(let k=0,J=ie.length;k<J;k++){const Q=n.get(ie[k]);Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture(),r.memory.textures++)}if(w.samples>0&&ce(w)===!1){$.__webglMultisampledFramebuffer=i.createFramebuffer(),$.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let k=0;k<ie.length;k++){const J=ie[k];$.__webglColorRenderbuffer[k]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,$.__webglColorRenderbuffer[k]);const Q=a.convert(J.format,J.colorSpace),j=a.convert(J.type),Z=S(J.internalFormat,Q,j,J.colorSpace,w.isXRRenderTarget===!0),pe=pt(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,Z,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+k,i.RENDERBUFFER,$.__webglColorRenderbuffer[k])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&($.__webglDepthRenderbuffer=i.createRenderbuffer(),_e($.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(z){t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture),je(i.TEXTURE_CUBE_MAP,y);for(let k=0;k<6;k++)if(y.mipmaps&&y.mipmaps.length>0)for(let J=0;J<y.mipmaps.length;J++)ve($.__webglFramebuffer[k][J],w,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+k,J);else ve($.__webglFramebuffer[k],w,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+k,0);m(y)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(H){for(let k=0,J=ie.length;k<J;k++){const Q=ie[k],j=n.get(Q);let Z=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(Z=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,j.__webglTexture),je(Z,Q),ve($.__webglFramebuffer,w,Q,i.COLOR_ATTACHMENT0+k,Z,0),m(Q)&&u(Z)}t.unbindTexture()}else{let k=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(k=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(k,W.__webglTexture),je(k,y),y.mipmaps&&y.mipmaps.length>0)for(let J=0;J<y.mipmaps.length;J++)ve($.__webglFramebuffer[J],w,y,i.COLOR_ATTACHMENT0,k,J);else ve($.__webglFramebuffer,w,y,i.COLOR_ATTACHMENT0,k,0);m(y)&&u(k),t.unbindTexture()}w.depthBuffer&&$e(w)}function Ge(w){const y=w.textures;for(let $=0,W=y.length;$<W;$++){const ie=y[$];if(m(ie)){const z=T(w),H=n.get(ie).__webglTexture;t.bindTexture(z,H),u(z),t.unbindTexture()}}}const Re=[],Oe=[];function Le(w){if(w.samples>0){if(ce(w)===!1){const y=w.textures,$=w.width,W=w.height;let ie=i.COLOR_BUFFER_BIT;const z=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,H=n.get(w),k=y.length>1;if(k)for(let Q=0;Q<y.length;Q++)t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,H.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,H.__webglMultisampledFramebuffer);const J=w.texture.mipmaps;J&&J.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,H.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,H.__webglFramebuffer);for(let Q=0;Q<y.length;Q++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),k){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,H.__webglColorRenderbuffer[Q]);const j=n.get(y[Q]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,j,0)}i.blitFramebuffer(0,0,$,W,0,0,$,W,ie,i.NEAREST),c===!0&&(Re.length=0,Oe.length=0,Re.push(i.COLOR_ATTACHMENT0+Q),w.depthBuffer&&w.resolveDepthBuffer===!1&&(Re.push(z),Oe.push(z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Oe)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Re))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),k)for(let Q=0;Q<y.length;Q++){t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,H.__webglColorRenderbuffer[Q]);const j=n.get(y[Q]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,H.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.TEXTURE_2D,j,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,H.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){const y=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function pt(w){return Math.min(s.maxSamples,w.samples)}function ce(w){const y=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Se(w){const y=r.render.frame;d.get(w)!==y&&(d.set(w,y),w.update())}function Fe(w,y){const $=w.colorSpace,W=w.format,ie=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||$!==Cs&&$!==ci&&(lt.getTransfer($)===ut?(W!==wn||ie!==kn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",$)),y}function ke(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=q,this.resetTextureUnits=G,this.setTexture2D=ue,this.setTexture2DArray=le,this.setTexture3D=xe,this.setTextureCube=oe,this.rebindTextures=et,this.setupRenderTarget=N,this.updateRenderTargetMipmap=Ge,this.updateMultisampleRenderTarget=Le,this.setupDepthRenderbuffer=$e,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=ce}function pv(i,e){function t(n,s=ci){let a;const r=lt.getTransfer(s);if(n===kn)return i.UNSIGNED_BYTE;if(n===Il)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Fd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===kd)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Nd)return i.BYTE;if(n===Ud)return i.SHORT;if(n===na)return i.UNSIGNED_SHORT;if(n===Dl)return i.INT;if(n===zi)return i.UNSIGNED_INT;if(n===Un)return i.FLOAT;if(n===ca)return i.HALF_FLOAT;if(n===Od)return i.ALPHA;if(n===Bd)return i.RGB;if(n===wn)return i.RGBA;if(n===sa)return i.DEPTH_COMPONENT;if(n===aa)return i.DEPTH_STENCIL;if(n===Ul)return i.RED;if(n===Fl)return i.RED_INTEGER;if(n===zd)return i.RG;if(n===kl)return i.RG_INTEGER;if(n===Ol)return i.RGBA_INTEGER;if(n===qa||n===Xa||n===Ya||n===ja)if(r===ut)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===qa)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Xa)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ya)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ja)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===qa)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Xa)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ya)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ja)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Vo||n===Wo||n===qo||n===Xo)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===Vo)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Wo)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===qo)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Xo)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Yo||n===jo||n===Ko)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===Yo||n===jo)return r===ut?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===Ko)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Jo||n===Zo||n===Qo||n===el||n===tl||n===nl||n===il||n===sl||n===al||n===rl||n===ol||n===ll||n===cl||n===dl)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===Jo)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Zo)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Qo)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===el)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===tl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===nl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===il)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===sl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===al)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===rl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ol)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ll)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===cl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===dl)return r===ut?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ul||n===hl||n===fl)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===ul)return r===ut?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===hl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===fl)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===pl||n===ml||n===gl||n===vl)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===pl)return a.COMPRESSED_RED_RGTC1_EXT;if(n===ml)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===gl)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===vl)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ia?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const mv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,gv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class vv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new eu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Qn({vertexShader:mv,fragmentShader:gv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new wt(new Vi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class _v extends Is{constructor(e,t){super();const n=this;let s=null,a=1,r=null,o="local-floor",c=1,l=null,d=null,f=null,p=null,h=null,v=null;const _=typeof XRWebGLBinding<"u",m=new vv,u={},T=t.getContextAttributes();let S=null,x=null;const I=[],C=[],L=new We;let F=null;const M=new Mn;M.viewport=new St;const E=new Mn;E.viewport=new St;const U=[M,E],G=new Bf;let q=null,ee=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(fe){let ge=I[fe];return ge===void 0&&(ge=new oo,I[fe]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(fe){let ge=I[fe];return ge===void 0&&(ge=new oo,I[fe]=ge),ge.getGripSpace()},this.getHand=function(fe){let ge=I[fe];return ge===void 0&&(ge=new oo,I[fe]=ge),ge.getHandSpace()};function ue(fe){const ge=C.indexOf(fe.inputSource);if(ge===-1)return;const ve=I[ge];ve!==void 0&&(ve.update(fe.inputSource,fe.frame,l||r),ve.dispatchEvent({type:fe.type,data:fe.inputSource}))}function le(){s.removeEventListener("select",ue),s.removeEventListener("selectstart",ue),s.removeEventListener("selectend",ue),s.removeEventListener("squeeze",ue),s.removeEventListener("squeezestart",ue),s.removeEventListener("squeezeend",ue),s.removeEventListener("end",le),s.removeEventListener("inputsourceschange",xe);for(let fe=0;fe<I.length;fe++){const ge=C[fe];ge!==null&&(C[fe]=null,I[fe].disconnect(ge))}q=null,ee=null,m.reset();for(const fe in u)delete u[fe];e.setRenderTarget(S),h=null,p=null,f=null,s=null,x=null,rt.stop(),n.isPresenting=!1,e.setPixelRatio(F),e.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(fe){a=fe,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(fe){o=fe,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(fe){l=fe},this.getBaseLayer=function(){return p!==null?p:h},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(fe){if(s=fe,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",ue),s.addEventListener("selectstart",ue),s.addEventListener("selectend",ue),s.addEventListener("squeeze",ue),s.addEventListener("squeezestart",ue),s.addEventListener("squeezeend",ue),s.addEventListener("end",le),s.addEventListener("inputsourceschange",xe),T.xrCompatible!==!0&&await t.makeXRCompatible(),F=e.getPixelRatio(),e.getSize(L),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let ve=null,_e=null,be=null;T.depth&&(be=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ve=T.stencil?aa:sa,_e=T.stencil?ia:zi);const $e={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:a};f=this.getBinding(),p=f.createProjectionLayer($e),s.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),x=new bi(p.textureWidth,p.textureHeight,{format:wn,type:kn,depthTexture:new Qd(p.textureWidth,p.textureHeight,_e,void 0,void 0,void 0,void 0,void 0,void 0,ve),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{const ve={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:a};h=new XRWebGLLayer(s,t,ve),s.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),x=new bi(h.framebufferWidth,h.framebufferHeight,{format:wn,type:kn,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await s.requestReferenceSpace(o),rt.setContext(s),rt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function xe(fe){for(let ge=0;ge<fe.removed.length;ge++){const ve=fe.removed[ge],_e=C.indexOf(ve);_e>=0&&(C[_e]=null,I[_e].disconnect(ve))}for(let ge=0;ge<fe.added.length;ge++){const ve=fe.added[ge];let _e=C.indexOf(ve);if(_e===-1){for(let $e=0;$e<I.length;$e++)if($e>=C.length){C.push(ve),_e=$e;break}else if(C[$e]===null){C[$e]=ve,_e=$e;break}if(_e===-1)break}const be=I[_e];be&&be.connect(ve)}}const oe=new K,Ee=new K;function Te(fe,ge,ve){oe.setFromMatrixPosition(ge.matrixWorld),Ee.setFromMatrixPosition(ve.matrixWorld);const _e=oe.distanceTo(Ee),be=ge.projectionMatrix.elements,$e=ve.projectionMatrix.elements,et=be[14]/(be[10]-1),N=be[14]/(be[10]+1),Ge=(be[9]+1)/be[5],Re=(be[9]-1)/be[5],Oe=(be[8]-1)/be[0],Le=($e[8]+1)/$e[0],pt=et*Oe,ce=et*Le,Se=_e/(-Oe+Le),Fe=Se*-Oe;if(ge.matrixWorld.decompose(fe.position,fe.quaternion,fe.scale),fe.translateX(Fe),fe.translateZ(Se),fe.matrixWorld.compose(fe.position,fe.quaternion,fe.scale),fe.matrixWorldInverse.copy(fe.matrixWorld).invert(),be[10]===-1)fe.projectionMatrix.copy(ge.projectionMatrix),fe.projectionMatrixInverse.copy(ge.projectionMatrixInverse);else{const ke=et+Se,w=N+Se,y=pt-Fe,$=ce+(_e-Fe),W=Ge*N/w*ke,ie=Re*N/w*ke;fe.projectionMatrix.makePerspective(y,$,W,ie,ke,w),fe.projectionMatrixInverse.copy(fe.projectionMatrix).invert()}}function Ne(fe,ge){ge===null?fe.matrixWorld.copy(fe.matrix):fe.matrixWorld.multiplyMatrices(ge.matrixWorld,fe.matrix),fe.matrixWorldInverse.copy(fe.matrixWorld).invert()}this.updateCamera=function(fe){if(s===null)return;let ge=fe.near,ve=fe.far;m.texture!==null&&(m.depthNear>0&&(ge=m.depthNear),m.depthFar>0&&(ve=m.depthFar)),G.near=E.near=M.near=ge,G.far=E.far=M.far=ve,(q!==G.near||ee!==G.far)&&(s.updateRenderState({depthNear:G.near,depthFar:G.far}),q=G.near,ee=G.far),G.layers.mask=fe.layers.mask|6,M.layers.mask=G.layers.mask&3,E.layers.mask=G.layers.mask&5;const _e=fe.parent,be=G.cameras;Ne(G,_e);for(let $e=0;$e<be.length;$e++)Ne(be[$e],_e);be.length===2?Te(G,M,E):G.projectionMatrix.copy(M.projectionMatrix),je(fe,G,_e)};function je(fe,ge,ve){ve===null?fe.matrix.copy(ge.matrixWorld):(fe.matrix.copy(ve.matrixWorld),fe.matrix.invert(),fe.matrix.multiply(ge.matrixWorld)),fe.matrix.decompose(fe.position,fe.quaternion,fe.scale),fe.updateMatrixWorld(!0),fe.projectionMatrix.copy(ge.projectionMatrix),fe.projectionMatrixInverse.copy(ge.projectionMatrixInverse),fe.isPerspectiveCamera&&(fe.fov=yl*2*Math.atan(1/fe.projectionMatrix.elements[5]),fe.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(p===null&&h===null))return c},this.setFoveation=function(fe){c=fe,p!==null&&(p.fixedFoveation=fe),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=fe)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(G)},this.getCameraTexture=function(fe){return u[fe]};let st=null;function at(fe,ge){if(d=ge.getViewerPose(l||r),v=ge,d!==null){const ve=d.views;h!==null&&(e.setRenderTargetFramebuffer(x,h.framebuffer),e.setRenderTarget(x));let _e=!1;ve.length!==G.cameras.length&&(G.cameras.length=0,_e=!0);for(let N=0;N<ve.length;N++){const Ge=ve[N];let Re=null;if(h!==null)Re=h.getViewport(Ge);else{const Le=f.getViewSubImage(p,Ge);Re=Le.viewport,N===0&&(e.setRenderTargetTextures(x,Le.colorTexture,Le.depthStencilTexture),e.setRenderTarget(x))}let Oe=U[N];Oe===void 0&&(Oe=new Mn,Oe.layers.enable(N),Oe.viewport=new St,U[N]=Oe),Oe.matrix.fromArray(Ge.transform.matrix),Oe.matrix.decompose(Oe.position,Oe.quaternion,Oe.scale),Oe.projectionMatrix.fromArray(Ge.projectionMatrix),Oe.projectionMatrixInverse.copy(Oe.projectionMatrix).invert(),Oe.viewport.set(Re.x,Re.y,Re.width,Re.height),N===0&&(G.matrix.copy(Oe.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),_e===!0&&G.cameras.push(Oe)}const be=s.enabledFeatures;if(be&&be.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){f=n.getBinding();const N=f.getDepthInformation(ve[0]);N&&N.isValid&&N.texture&&m.init(N,s.renderState)}if(be&&be.includes("camera-access")&&_){e.state.unbindTexture(),f=n.getBinding();for(let N=0;N<ve.length;N++){const Ge=ve[N].camera;if(Ge){let Re=u[Ge];Re||(Re=new eu,u[Ge]=Re);const Oe=f.getCameraImage(Ge);Re.sourceTexture=Oe}}}}for(let ve=0;ve<I.length;ve++){const _e=C[ve],be=I[ve];_e!==null&&be!==void 0&&be.update(_e,ge,l||r)}st&&st(fe,ge),ge.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ge}),v=null}const rt=new iu;rt.setAnimationLoop(at),this.setAnimationLoop=function(fe){st=fe},this.dispose=function(){}}}const Ci=new Tn,yv=new vt;function bv(i,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,Yd(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,T,S,x){u.isMeshBasicMaterial||u.isMeshLambertMaterial?a(m,u):u.isMeshToonMaterial?(a(m,u),f(m,u)):u.isMeshPhongMaterial?(a(m,u),d(m,u)):u.isMeshStandardMaterial?(a(m,u),p(m,u),u.isMeshPhysicalMaterial&&h(m,u,x)):u.isMeshMatcapMaterial?(a(m,u),v(m,u)):u.isMeshDepthMaterial?a(m,u):u.isMeshDistanceMaterial?(a(m,u),_(m,u)):u.isMeshNormalMaterial?a(m,u):u.isLineBasicMaterial?(r(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?c(m,u,T,S):u.isSpriteMaterial?l(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function a(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Jt&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Jt&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);const T=e.get(u),S=T.envMap,x=T.envMapRotation;S&&(m.envMap.value=S,Ci.copy(x),Ci.x*=-1,Ci.y*=-1,Ci.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Ci.y*=-1,Ci.z*=-1),m.envMapRotation.value.setFromMatrix4(yv.makeRotationFromEuler(Ci)),m.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function r(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function c(m,u,T,S){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*T,m.scale.value=S*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function l(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function d(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function f(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function p(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function h(m,u,T){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Jt&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=T.texture,m.transmissionSamplerSize.value.set(T.width,T.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function v(m,u){u.matcap&&(m.matcap.value=u.matcap)}function _(m,u){const T=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(T.matrixWorld),m.nearDistance.value=T.shadow.camera.near,m.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function xv(i,e,t,n){let s={},a={},r=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(T,S){const x=S.program;n.uniformBlockBinding(T,x)}function l(T,S){let x=s[T.id];x===void 0&&(v(T),x=d(T),s[T.id]=x,T.addEventListener("dispose",m));const I=S.program;n.updateUBOMapping(T,I);const C=e.render.frame;a[T.id]!==C&&(p(T),a[T.id]=C)}function d(T){const S=f();T.__bindingPointIndex=S;const x=i.createBuffer(),I=T.__size,C=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,I,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,x),x}function f(){for(let T=0;T<o;T++)if(r.indexOf(T)===-1)return r.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(T){const S=s[T.id],x=T.uniforms,I=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let C=0,L=x.length;C<L;C++){const F=Array.isArray(x[C])?x[C]:[x[C]];for(let M=0,E=F.length;M<E;M++){const U=F[M];if(h(U,C,M,I)===!0){const G=U.__offset,q=Array.isArray(U.value)?U.value:[U.value];let ee=0;for(let ue=0;ue<q.length;ue++){const le=q[ue],xe=_(le);typeof le=="number"||typeof le=="boolean"?(U.__data[0]=le,i.bufferSubData(i.UNIFORM_BUFFER,G+ee,U.__data)):le.isMatrix3?(U.__data[0]=le.elements[0],U.__data[1]=le.elements[1],U.__data[2]=le.elements[2],U.__data[3]=0,U.__data[4]=le.elements[3],U.__data[5]=le.elements[4],U.__data[6]=le.elements[5],U.__data[7]=0,U.__data[8]=le.elements[6],U.__data[9]=le.elements[7],U.__data[10]=le.elements[8],U.__data[11]=0):(le.toArray(U.__data,ee),ee+=xe.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,G,U.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(T,S,x,I){const C=T.value,L=S+"_"+x;if(I[L]===void 0)return typeof C=="number"||typeof C=="boolean"?I[L]=C:I[L]=C.clone(),!0;{const F=I[L];if(typeof C=="number"||typeof C=="boolean"){if(F!==C)return I[L]=C,!0}else if(F.equals(C)===!1)return F.copy(C),!0}return!1}function v(T){const S=T.uniforms;let x=0;const I=16;for(let L=0,F=S.length;L<F;L++){const M=Array.isArray(S[L])?S[L]:[S[L]];for(let E=0,U=M.length;E<U;E++){const G=M[E],q=Array.isArray(G.value)?G.value:[G.value];for(let ee=0,ue=q.length;ee<ue;ee++){const le=q[ee],xe=_(le),oe=x%I,Ee=oe%xe.boundary,Te=oe+Ee;x+=Ee,Te!==0&&I-Te<xe.storage&&(x+=I-Te),G.__data=new Float32Array(xe.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=x,x+=xe.storage}}}const C=x%I;return C>0&&(x+=I-C),T.__size=x,T.__cache={},this}function _(T){const S={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(S.boundary=4,S.storage=4):T.isVector2?(S.boundary=8,S.storage=8):T.isVector3||T.isColor?(S.boundary=16,S.storage=12):T.isVector4?(S.boundary=16,S.storage=16):T.isMatrix3?(S.boundary=48,S.storage=48):T.isMatrix4?(S.boundary=64,S.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),S}function m(T){const S=T.target;S.removeEventListener("dispose",m);const x=r.indexOf(S.__bindingPointIndex);r.splice(x,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete a[S.id]}function u(){for(const T in s)i.deleteBuffer(s[T]);r=[],s={},a={}}return{bind:c,update:l,dispose:u}}class Sv{constructor(e={}){const{canvas:t=jh(),context:n=null,depth:s=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=r;const v=new Uint32Array(4),_=new Int32Array(4);let m=null,u=null;const T=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let I=!1;this._outputColorSpace=an;let C=0,L=0,F=null,M=-1,E=null;const U=new St,G=new St;let q=null;const ee=new Xe(0);let ue=0,le=t.width,xe=t.height,oe=1,Ee=null,Te=null;const Ne=new St(0,0,le,xe),je=new St(0,0,le,xe);let st=!1;const at=new Gl;let rt=!1,fe=!1;const ge=new vt,ve=new K,_e=new St,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let $e=!1;function et(){return F===null?oe:1}let N=n;function Ge(A,V){return t.getContext(A,V)}try{const A={alpha:!0,depth:s,stencil:a,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Pl}`),t.addEventListener("webglcontextlost",D,!1),t.addEventListener("webglcontextrestored",B,!1),t.addEventListener("webglcontextcreationerror",O,!1),N===null){const V="webgl2";if(N=Ge(V,A),N===null)throw Ge(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Re,Oe,Le,pt,ce,Se,Fe,ke,w,y,$,W,ie,z,H,k,J,Q,j,Z,pe,de,me,Ue;function b(){Re=new D0(N),Re.init(),de=new pv(N,Re),Oe=new w0(N,Re,e,de),Le=new hv(N,Re),Oe.reversedDepthBuffer&&p&&Le.buffers.depth.setReversed(!0),pt=new U0(N),ce=new Qg,Se=new fv(N,Re,Le,ce,Oe,de,pt),Fe=new A0(x),ke=new L0(x),w=new $f(N),me=new M0(N,w),y=new I0(N,w,pt,me),$=new k0(N,y,w,pt),j=new F0(N,Oe,Se),k=new T0(ce),W=new Zg(x,Fe,ke,Re,Oe,me,k),ie=new bv(x,ce),z=new tv,H=new ov(Re),Q=new S0(x,Fe,ke,Le,$,h,c),J=new dv(x,$,Oe),Ue=new xv(N,pt,Oe,Le),Z=new E0(N,Re,pt),pe=new N0(N,Re,pt),pt.programs=W.programs,x.capabilities=Oe,x.extensions=Re,x.properties=ce,x.renderLists=z,x.shadowMap=J,x.state=Le,x.info=pt}b();const P=new _v(x,N);this.xr=P,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const A=Re.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Re.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(A){A!==void 0&&(oe=A,this.setSize(le,xe,!1))},this.getSize=function(A){return A.set(le,xe)},this.setSize=function(A,V,ne=!0){if(P.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}le=A,xe=V,t.width=Math.floor(A*oe),t.height=Math.floor(V*oe),ne===!0&&(t.style.width=A+"px",t.style.height=V+"px"),this.setViewport(0,0,A,V)},this.getDrawingBufferSize=function(A){return A.set(le*oe,xe*oe).floor()},this.setDrawingBufferSize=function(A,V,ne){le=A,xe=V,oe=ne,t.width=Math.floor(A*ne),t.height=Math.floor(V*ne),this.setViewport(0,0,A,V)},this.getCurrentViewport=function(A){return A.copy(U)},this.getViewport=function(A){return A.copy(Ne)},this.setViewport=function(A,V,ne,se){A.isVector4?Ne.set(A.x,A.y,A.z,A.w):Ne.set(A,V,ne,se),Le.viewport(U.copy(Ne).multiplyScalar(oe).round())},this.getScissor=function(A){return A.copy(je)},this.setScissor=function(A,V,ne,se){A.isVector4?je.set(A.x,A.y,A.z,A.w):je.set(A,V,ne,se),Le.scissor(G.copy(je).multiplyScalar(oe).round())},this.getScissorTest=function(){return st},this.setScissorTest=function(A){Le.setScissorTest(st=A)},this.setOpaqueSort=function(A){Ee=A},this.setTransparentSort=function(A){Te=A},this.getClearColor=function(A){return A.copy(Q.getClearColor())},this.setClearColor=function(){Q.setClearColor(...arguments)},this.getClearAlpha=function(){return Q.getClearAlpha()},this.setClearAlpha=function(){Q.setClearAlpha(...arguments)},this.clear=function(A=!0,V=!0,ne=!0){let se=0;if(A){let X=!1;if(F!==null){const Me=F.texture.format;X=Me===Ol||Me===kl||Me===Fl}if(X){const Me=F.texture.type,Ce=Me===kn||Me===zi||Me===na||Me===ia||Me===Il||Me===Nl,Ie=Q.getClearColor(),Pe=Q.getClearAlpha(),He=Ie.r,Ve=Ie.g,Be=Ie.b;Ce?(v[0]=He,v[1]=Ve,v[2]=Be,v[3]=Pe,N.clearBufferuiv(N.COLOR,0,v)):(_[0]=He,_[1]=Ve,_[2]=Be,_[3]=Pe,N.clearBufferiv(N.COLOR,0,_))}else se|=N.COLOR_BUFFER_BIT}V&&(se|=N.DEPTH_BUFFER_BIT),ne&&(se|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(se)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",D,!1),t.removeEventListener("webglcontextrestored",B,!1),t.removeEventListener("webglcontextcreationerror",O,!1),Q.dispose(),z.dispose(),H.dispose(),ce.dispose(),Fe.dispose(),ke.dispose(),$.dispose(),me.dispose(),Ue.dispose(),W.dispose(),P.dispose(),P.removeEventListener("sessionstart",Ae),P.removeEventListener("sessionend",tt),Et.stop()};function D(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),I=!0}function B(){console.log("THREE.WebGLRenderer: Context Restored."),I=!1;const A=pt.autoReset,V=J.enabled,ne=J.autoUpdate,se=J.needsUpdate,X=J.type;b(),pt.autoReset=A,J.enabled=V,J.autoUpdate=ne,J.needsUpdate=se,J.type=X}function O(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function R(A){const V=A.target;V.removeEventListener("dispose",R),Y(V)}function Y(A){he(A),ce.remove(A)}function he(A){const V=ce.get(A).programs;V!==void 0&&(V.forEach(function(ne){W.releaseProgram(ne)}),A.isShaderMaterial&&W.releaseShaderCache(A))}this.renderBufferDirect=function(A,V,ne,se,X,Me){V===null&&(V=be);const Ce=X.isMesh&&X.matrixWorld.determinant()<0,Ie=_u(A,V,ne,se,X);Le.setMaterial(se,Ce);let Pe=ne.index,He=1;if(se.wireframe===!0){if(Pe=y.getWireframeAttribute(ne),Pe===void 0)return;He=2}const Ve=ne.drawRange,Be=ne.attributes.position;let Ze=Ve.start*He,dt=(Ve.start+Ve.count)*He;Me!==null&&(Ze=Math.max(Ze,Me.start*He),dt=Math.min(dt,(Me.start+Me.count)*He)),Pe!==null?(Ze=Math.max(Ze,0),dt=Math.min(dt,Pe.count)):Be!=null&&(Ze=Math.max(Ze,0),dt=Math.min(dt,Be.count));const bt=dt-Ze;if(bt<0||bt===1/0)return;me.setup(X,se,Ie,ne,Pe);let gt,ft=Z;if(Pe!==null&&(gt=w.get(Pe),ft=pe,ft.setIndex(gt)),X.isMesh)se.wireframe===!0?(Le.setLineWidth(se.wireframeLinewidth*et()),ft.setMode(N.LINES)):ft.setMode(N.TRIANGLES);else if(X.isLine){let ze=se.linewidth;ze===void 0&&(ze=1),Le.setLineWidth(ze*et()),X.isLineSegments?ft.setMode(N.LINES):X.isLineLoop?ft.setMode(N.LINE_LOOP):ft.setMode(N.LINE_STRIP)}else X.isPoints?ft.setMode(N.POINTS):X.isSprite&&ft.setMode(N.TRIANGLES);if(X.isBatchedMesh)if(X._multiDrawInstances!==null)ra("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ft.renderMultiDrawInstances(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount,X._multiDrawInstances);else if(Re.get("WEBGL_multi_draw"))ft.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{const ze=X._multiDrawStarts,_t=X._multiDrawCounts,ot=X._multiDrawCount,Qt=Pe?w.get(Pe).bytesPerElement:1,Xi=ce.get(se).currentProgram.getUniforms();for(let en=0;en<ot;en++)Xi.setValue(N,"_gl_DrawID",en),ft.render(ze[en]/Qt,_t[en])}else if(X.isInstancedMesh)ft.renderInstances(Ze,bt,X.count);else if(ne.isInstancedBufferGeometry){const ze=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,_t=Math.min(ne.instanceCount,ze);ft.renderInstances(Ze,bt,_t)}else ft.render(Ze,bt)};function te(A,V,ne){A.transparent===!0&&A.side===Pn&&A.forceSinglePass===!1?(A.side=Jt,A.needsUpdate=!0,_a(A,V,ne),A.side=yi,A.needsUpdate=!0,_a(A,V,ne),A.side=Pn):_a(A,V,ne)}this.compile=function(A,V,ne=null){ne===null&&(ne=A),u=H.get(ne),u.init(V),S.push(u),ne.traverseVisible(function(X){X.isLight&&X.layers.test(V.layers)&&(u.pushLight(X),X.castShadow&&u.pushShadow(X))}),A!==ne&&A.traverseVisible(function(X){X.isLight&&X.layers.test(V.layers)&&(u.pushLight(X),X.castShadow&&u.pushShadow(X))}),u.setupLights();const se=new Set;return A.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;const Me=X.material;if(Me)if(Array.isArray(Me))for(let Ce=0;Ce<Me.length;Ce++){const Ie=Me[Ce];te(Ie,ne,X),se.add(Ie)}else te(Me,ne,X),se.add(Me)}),u=S.pop(),se},this.compileAsync=function(A,V,ne=null){const se=this.compile(A,V,ne);return new Promise(X=>{function Me(){if(se.forEach(function(Ce){ce.get(Ce).currentProgram.isReady()&&se.delete(Ce)}),se.size===0){X(A);return}setTimeout(Me,10)}Re.get("KHR_parallel_shader_compile")!==null?Me():setTimeout(Me,10)})};let re=null;function De(A){re&&re(A)}function Ae(){Et.stop()}function tt(){Et.start()}const Et=new iu;Et.setAnimationLoop(De),typeof self<"u"&&Et.setContext(self),this.setAnimationLoop=function(A){re=A,P.setAnimationLoop(A),A===null?Et.stop():Et.start()},P.addEventListener("sessionstart",Ae),P.addEventListener("sessionend",tt),this.render=function(A,V){if(V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),P.enabled===!0&&P.isPresenting===!0&&(P.cameraAutoUpdate===!0&&P.updateCamera(V),V=P.getCamera()),A.isScene===!0&&A.onBeforeRender(x,A,V,F),u=H.get(A,S.length),u.init(V),S.push(u),ge.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),at.setFromProjectionMatrix(ge,Fn,V.reversedDepth),fe=this.localClippingEnabled,rt=k.init(this.clippingPlanes,fe),m=z.get(A,T.length),m.init(),T.push(m),P.enabled===!0&&P.isPresenting===!0){const Me=x.xr.getDepthSensingMesh();Me!==null&&dn(Me,V,-1/0,x.sortObjects)}dn(A,V,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Ee,Te),$e=P.enabled===!1||P.isPresenting===!1||P.hasDepthSensing()===!1,$e&&Q.addToRenderList(m,A),this.info.render.frame++,rt===!0&&k.beginShadows();const ne=u.state.shadowsArray;J.render(ne,A,V),rt===!0&&k.endShadows(),this.info.autoReset===!0&&this.info.reset();const se=m.opaque,X=m.transmissive;if(u.setupLights(),V.isArrayCamera){const Me=V.cameras;if(X.length>0)for(let Ce=0,Ie=Me.length;Ce<Ie;Ce++){const Pe=Me[Ce];ga(se,X,A,Pe)}$e&&Q.render(A);for(let Ce=0,Ie=Me.length;Ce<Ie;Ce++){const Pe=Me[Ce];qi(m,A,Pe,Pe.viewport)}}else X.length>0&&ga(se,X,A,V),$e&&Q.render(A),qi(m,A,V);F!==null&&L===0&&(Se.updateMultisampleRenderTarget(F),Se.updateRenderTargetMipmap(F)),A.isScene===!0&&A.onAfterRender(x,A,V),me.resetDefaultState(),M=-1,E=null,S.pop(),S.length>0?(u=S[S.length-1],rt===!0&&k.setGlobalState(x.clippingPlanes,u.state.camera)):u=null,T.pop(),T.length>0?m=T[T.length-1]:m=null};function dn(A,V,ne,se){if(A.visible===!1)return;if(A.layers.test(V.layers)){if(A.isGroup)ne=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(V);else if(A.isLight)u.pushLight(A),A.castShadow&&u.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||at.intersectsSprite(A)){se&&_e.setFromMatrixPosition(A.matrixWorld).applyMatrix4(ge);const Ce=$.update(A),Ie=A.material;Ie.visible&&m.push(A,Ce,Ie,ne,_e.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||at.intersectsObject(A))){const Ce=$.update(A),Ie=A.material;if(se&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),_e.copy(A.boundingSphere.center)):(Ce.boundingSphere===null&&Ce.computeBoundingSphere(),_e.copy(Ce.boundingSphere.center)),_e.applyMatrix4(A.matrixWorld).applyMatrix4(ge)),Array.isArray(Ie)){const Pe=Ce.groups;for(let He=0,Ve=Pe.length;He<Ve;He++){const Be=Pe[He],Ze=Ie[Be.materialIndex];Ze&&Ze.visible&&m.push(A,Ce,Ze,ne,_e.z,Be)}}else Ie.visible&&m.push(A,Ce,Ie,ne,_e.z,null)}}const Me=A.children;for(let Ce=0,Ie=Me.length;Ce<Ie;Ce++)dn(Me[Ce],V,ne,se)}function qi(A,V,ne,se){const X=A.opaque,Me=A.transmissive,Ce=A.transparent;u.setupLightsView(ne),rt===!0&&k.setGlobalState(x.clippingPlanes,ne),se&&Le.viewport(U.copy(se)),X.length>0&&va(X,V,ne),Me.length>0&&va(Me,V,ne),Ce.length>0&&va(Ce,V,ne),Le.buffers.depth.setTest(!0),Le.buffers.depth.setMask(!0),Le.buffers.color.setMask(!0),Le.setPolygonOffset(!1)}function ga(A,V,ne,se){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[se.id]===void 0&&(u.state.transmissionRenderTarget[se.id]=new bi(1,1,{generateMipmaps:!0,type:Re.has("EXT_color_buffer_half_float")||Re.has("EXT_color_buffer_float")?ca:kn,minFilter:Fi,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:lt.workingColorSpace}));const Me=u.state.transmissionRenderTarget[se.id],Ce=se.viewport||U;Me.setSize(Ce.z*x.transmissionResolutionScale,Ce.w*x.transmissionResolutionScale);const Ie=x.getRenderTarget(),Pe=x.getActiveCubeFace(),He=x.getActiveMipmapLevel();x.setRenderTarget(Me),x.getClearColor(ee),ue=x.getClearAlpha(),ue<1&&x.setClearColor(16777215,.5),x.clear(),$e&&Q.render(ne);const Ve=x.toneMapping;x.toneMapping=mi;const Be=se.viewport;if(se.viewport!==void 0&&(se.viewport=void 0),u.setupLightsView(se),rt===!0&&k.setGlobalState(x.clippingPlanes,se),va(A,ne,se),Se.updateMultisampleRenderTarget(Me),Se.updateRenderTargetMipmap(Me),Re.has("WEBGL_multisampled_render_to_texture")===!1){let Ze=!1;for(let dt=0,bt=V.length;dt<bt;dt++){const gt=V[dt],ft=gt.object,ze=gt.geometry,_t=gt.material,ot=gt.group;if(_t.side===Pn&&ft.layers.test(se.layers)){const Qt=_t.side;_t.side=Jt,_t.needsUpdate=!0,jl(ft,ne,se,ze,_t,ot),_t.side=Qt,_t.needsUpdate=!0,Ze=!0}}Ze===!0&&(Se.updateMultisampleRenderTarget(Me),Se.updateRenderTargetMipmap(Me))}x.setRenderTarget(Ie,Pe,He),x.setClearColor(ee,ue),Be!==void 0&&(se.viewport=Be),x.toneMapping=Ve}function va(A,V,ne){const se=V.isScene===!0?V.overrideMaterial:null;for(let X=0,Me=A.length;X<Me;X++){const Ce=A[X],Ie=Ce.object,Pe=Ce.geometry,He=Ce.group;let Ve=Ce.material;Ve.allowOverride===!0&&se!==null&&(Ve=se),Ie.layers.test(ne.layers)&&jl(Ie,V,ne,Pe,Ve,He)}}function jl(A,V,ne,se,X,Me){A.onBeforeRender(x,V,ne,se,X,Me),A.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),X.onBeforeRender(x,V,ne,se,A,Me),X.transparent===!0&&X.side===Pn&&X.forceSinglePass===!1?(X.side=Jt,X.needsUpdate=!0,x.renderBufferDirect(ne,V,se,X,A,Me),X.side=yi,X.needsUpdate=!0,x.renderBufferDirect(ne,V,se,X,A,Me),X.side=Pn):x.renderBufferDirect(ne,V,se,X,A,Me),A.onAfterRender(x,V,ne,se,X,Me)}function _a(A,V,ne){V.isScene!==!0&&(V=be);const se=ce.get(A),X=u.state.lights,Me=u.state.shadowsArray,Ce=X.state.version,Ie=W.getParameters(A,X.state,Me,V,ne),Pe=W.getProgramCacheKey(Ie);let He=se.programs;se.environment=A.isMeshStandardMaterial?V.environment:null,se.fog=V.fog,se.envMap=(A.isMeshStandardMaterial?ke:Fe).get(A.envMap||se.environment),se.envMapRotation=se.environment!==null&&A.envMap===null?V.environmentRotation:A.envMapRotation,He===void 0&&(A.addEventListener("dispose",R),He=new Map,se.programs=He);let Ve=He.get(Pe);if(Ve!==void 0){if(se.currentProgram===Ve&&se.lightsStateVersion===Ce)return Jl(A,Ie),Ve}else Ie.uniforms=W.getUniforms(A),A.onBeforeCompile(Ie,x),Ve=W.acquireProgram(Ie,Pe),He.set(Pe,Ve),se.uniforms=Ie.uniforms;const Be=se.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Be.clippingPlanes=k.uniform),Jl(A,Ie),se.needsLights=bu(A),se.lightsStateVersion=Ce,se.needsLights&&(Be.ambientLightColor.value=X.state.ambient,Be.lightProbe.value=X.state.probe,Be.directionalLights.value=X.state.directional,Be.directionalLightShadows.value=X.state.directionalShadow,Be.spotLights.value=X.state.spot,Be.spotLightShadows.value=X.state.spotShadow,Be.rectAreaLights.value=X.state.rectArea,Be.ltc_1.value=X.state.rectAreaLTC1,Be.ltc_2.value=X.state.rectAreaLTC2,Be.pointLights.value=X.state.point,Be.pointLightShadows.value=X.state.pointShadow,Be.hemisphereLights.value=X.state.hemi,Be.directionalShadowMap.value=X.state.directionalShadowMap,Be.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Be.spotShadowMap.value=X.state.spotShadowMap,Be.spotLightMatrix.value=X.state.spotLightMatrix,Be.spotLightMap.value=X.state.spotLightMap,Be.pointShadowMap.value=X.state.pointShadowMap,Be.pointShadowMatrix.value=X.state.pointShadowMatrix),se.currentProgram=Ve,se.uniformsList=null,Ve}function Kl(A){if(A.uniformsList===null){const V=A.currentProgram.getUniforms();A.uniformsList=Ka.seqWithValue(V.seq,A.uniforms)}return A.uniformsList}function Jl(A,V){const ne=ce.get(A);ne.outputColorSpace=V.outputColorSpace,ne.batching=V.batching,ne.batchingColor=V.batchingColor,ne.instancing=V.instancing,ne.instancingColor=V.instancingColor,ne.instancingMorph=V.instancingMorph,ne.skinning=V.skinning,ne.morphTargets=V.morphTargets,ne.morphNormals=V.morphNormals,ne.morphColors=V.morphColors,ne.morphTargetsCount=V.morphTargetsCount,ne.numClippingPlanes=V.numClippingPlanes,ne.numIntersection=V.numClipIntersection,ne.vertexAlphas=V.vertexAlphas,ne.vertexTangents=V.vertexTangents,ne.toneMapping=V.toneMapping}function _u(A,V,ne,se,X){V.isScene!==!0&&(V=be),Se.resetTextureUnits();const Me=V.fog,Ce=se.isMeshStandardMaterial?V.environment:null,Ie=F===null?x.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:Cs,Pe=(se.isMeshStandardMaterial?ke:Fe).get(se.envMap||Ce),He=se.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,Ve=!!ne.attributes.tangent&&(!!se.normalMap||se.anisotropy>0),Be=!!ne.morphAttributes.position,Ze=!!ne.morphAttributes.normal,dt=!!ne.morphAttributes.color;let bt=mi;se.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(bt=x.toneMapping);const gt=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,ft=gt!==void 0?gt.length:0,ze=ce.get(se),_t=u.state.lights;if(rt===!0&&(fe===!0||A!==E)){const $t=A===E&&se.id===M;k.setState(se,A,$t)}let ot=!1;se.version===ze.__version?(ze.needsLights&&ze.lightsStateVersion!==_t.state.version||ze.outputColorSpace!==Ie||X.isBatchedMesh&&ze.batching===!1||!X.isBatchedMesh&&ze.batching===!0||X.isBatchedMesh&&ze.batchingColor===!0&&X.colorTexture===null||X.isBatchedMesh&&ze.batchingColor===!1&&X.colorTexture!==null||X.isInstancedMesh&&ze.instancing===!1||!X.isInstancedMesh&&ze.instancing===!0||X.isSkinnedMesh&&ze.skinning===!1||!X.isSkinnedMesh&&ze.skinning===!0||X.isInstancedMesh&&ze.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&ze.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&ze.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&ze.instancingMorph===!1&&X.morphTexture!==null||ze.envMap!==Pe||se.fog===!0&&ze.fog!==Me||ze.numClippingPlanes!==void 0&&(ze.numClippingPlanes!==k.numPlanes||ze.numIntersection!==k.numIntersection)||ze.vertexAlphas!==He||ze.vertexTangents!==Ve||ze.morphTargets!==Be||ze.morphNormals!==Ze||ze.morphColors!==dt||ze.toneMapping!==bt||ze.morphTargetsCount!==ft)&&(ot=!0):(ot=!0,ze.__version=se.version);let Qt=ze.currentProgram;ot===!0&&(Qt=_a(se,V,X));let Xi=!1,en=!1,ks=!1;const yt=Qt.getUniforms(),un=ze.uniforms;if(Le.useProgram(Qt.program)&&(Xi=!0,en=!0,ks=!0),se.id!==M&&(M=se.id,en=!0),Xi||E!==A){Le.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),yt.setValue(N,"projectionMatrix",A.projectionMatrix),yt.setValue(N,"viewMatrix",A.matrixWorldInverse);const jt=yt.map.cameraPosition;jt!==void 0&&jt.setValue(N,ve.setFromMatrixPosition(A.matrixWorld)),Oe.logarithmicDepthBuffer&&yt.setValue(N,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(se.isMeshPhongMaterial||se.isMeshToonMaterial||se.isMeshLambertMaterial||se.isMeshBasicMaterial||se.isMeshStandardMaterial||se.isShaderMaterial)&&yt.setValue(N,"isOrthographic",A.isOrthographicCamera===!0),E!==A&&(E=A,en=!0,ks=!0)}if(X.isSkinnedMesh){yt.setOptional(N,X,"bindMatrix"),yt.setOptional(N,X,"bindMatrixInverse");const $t=X.skeleton;$t&&($t.boneTexture===null&&$t.computeBoneTexture(),yt.setValue(N,"boneTexture",$t.boneTexture,Se))}X.isBatchedMesh&&(yt.setOptional(N,X,"batchingTexture"),yt.setValue(N,"batchingTexture",X._matricesTexture,Se),yt.setOptional(N,X,"batchingIdTexture"),yt.setValue(N,"batchingIdTexture",X._indirectTexture,Se),yt.setOptional(N,X,"batchingColorTexture"),X._colorsTexture!==null&&yt.setValue(N,"batchingColorTexture",X._colorsTexture,Se));const hn=ne.morphAttributes;if((hn.position!==void 0||hn.normal!==void 0||hn.color!==void 0)&&j.update(X,ne,Qt),(en||ze.receiveShadow!==X.receiveShadow)&&(ze.receiveShadow=X.receiveShadow,yt.setValue(N,"receiveShadow",X.receiveShadow)),se.isMeshGouraudMaterial&&se.envMap!==null&&(un.envMap.value=Pe,un.flipEnvMap.value=Pe.isCubeTexture&&Pe.isRenderTargetTexture===!1?-1:1),se.isMeshStandardMaterial&&se.envMap===null&&V.environment!==null&&(un.envMapIntensity.value=V.environmentIntensity),en&&(yt.setValue(N,"toneMappingExposure",x.toneMappingExposure),ze.needsLights&&yu(un,ks),Me&&se.fog===!0&&ie.refreshFogUniforms(un,Me),ie.refreshMaterialUniforms(un,se,oe,xe,u.state.transmissionRenderTarget[A.id]),Ka.upload(N,Kl(ze),un,Se)),se.isShaderMaterial&&se.uniformsNeedUpdate===!0&&(Ka.upload(N,Kl(ze),un,Se),se.uniformsNeedUpdate=!1),se.isSpriteMaterial&&yt.setValue(N,"center",X.center),yt.setValue(N,"modelViewMatrix",X.modelViewMatrix),yt.setValue(N,"normalMatrix",X.normalMatrix),yt.setValue(N,"modelMatrix",X.matrixWorld),se.isShaderMaterial||se.isRawShaderMaterial){const $t=se.uniformsGroups;for(let jt=0,Dr=$t.length;jt<Dr;jt++){const Si=$t[jt];Ue.update(Si,Qt),Ue.bind(Si,Qt)}}return Qt}function yu(A,V){A.ambientLightColor.needsUpdate=V,A.lightProbe.needsUpdate=V,A.directionalLights.needsUpdate=V,A.directionalLightShadows.needsUpdate=V,A.pointLights.needsUpdate=V,A.pointLightShadows.needsUpdate=V,A.spotLights.needsUpdate=V,A.spotLightShadows.needsUpdate=V,A.rectAreaLights.needsUpdate=V,A.hemisphereLights.needsUpdate=V}function bu(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(A,V,ne){const se=ce.get(A);se.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,se.__autoAllocateDepthBuffer===!1&&(se.__useRenderToTexture=!1),ce.get(A.texture).__webglTexture=V,ce.get(A.depthTexture).__webglTexture=se.__autoAllocateDepthBuffer?void 0:ne,se.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,V){const ne=ce.get(A);ne.__webglFramebuffer=V,ne.__useDefaultFramebuffer=V===void 0};const xu=N.createFramebuffer();this.setRenderTarget=function(A,V=0,ne=0){F=A,C=V,L=ne;let se=!0,X=null,Me=!1,Ce=!1;if(A){const Pe=ce.get(A);if(Pe.__useDefaultFramebuffer!==void 0)Le.bindFramebuffer(N.FRAMEBUFFER,null),se=!1;else if(Pe.__webglFramebuffer===void 0)Se.setupRenderTarget(A);else if(Pe.__hasExternalTextures)Se.rebindTextures(A,ce.get(A.texture).__webglTexture,ce.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Be=A.depthTexture;if(Pe.__boundDepthTexture!==Be){if(Be!==null&&ce.has(Be)&&(A.width!==Be.image.width||A.height!==Be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Se.setupDepthRenderbuffer(A)}}const He=A.texture;(He.isData3DTexture||He.isDataArrayTexture||He.isCompressedArrayTexture)&&(Ce=!0);const Ve=ce.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ve[V])?X=Ve[V][ne]:X=Ve[V],Me=!0):A.samples>0&&Se.useMultisampledRTT(A)===!1?X=ce.get(A).__webglMultisampledFramebuffer:Array.isArray(Ve)?X=Ve[ne]:X=Ve,U.copy(A.viewport),G.copy(A.scissor),q=A.scissorTest}else U.copy(Ne).multiplyScalar(oe).floor(),G.copy(je).multiplyScalar(oe).floor(),q=st;if(ne!==0&&(X=xu),Le.bindFramebuffer(N.FRAMEBUFFER,X)&&se&&Le.drawBuffers(A,X),Le.viewport(U),Le.scissor(G),Le.setScissorTest(q),Me){const Pe=ce.get(A.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+V,Pe.__webglTexture,ne)}else if(Ce){const Pe=V;for(let He=0;He<A.textures.length;He++){const Ve=ce.get(A.textures[He]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+He,Ve.__webglTexture,ne,Pe)}}else if(A!==null&&ne!==0){const Pe=ce.get(A.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Pe.__webglTexture,ne)}M=-1},this.readRenderTargetPixels=function(A,V,ne,se,X,Me,Ce,Ie=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=ce.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ce!==void 0&&(Pe=Pe[Ce]),Pe){Le.bindFramebuffer(N.FRAMEBUFFER,Pe);try{const He=A.textures[Ie],Ve=He.format,Be=He.type;if(!Oe.textureFormatReadable(Ve)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Oe.textureTypeReadable(Be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=A.width-se&&ne>=0&&ne<=A.height-X&&(A.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Ie),N.readPixels(V,ne,se,X,de.convert(Ve),de.convert(Be),Me))}finally{const He=F!==null?ce.get(F).__webglFramebuffer:null;Le.bindFramebuffer(N.FRAMEBUFFER,He)}}},this.readRenderTargetPixelsAsync=async function(A,V,ne,se,X,Me,Ce,Ie=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=ce.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ce!==void 0&&(Pe=Pe[Ce]),Pe)if(V>=0&&V<=A.width-se&&ne>=0&&ne<=A.height-X){Le.bindFramebuffer(N.FRAMEBUFFER,Pe);const He=A.textures[Ie],Ve=He.format,Be=He.type;if(!Oe.textureFormatReadable(Ve))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Oe.textureTypeReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ze=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Ze),N.bufferData(N.PIXEL_PACK_BUFFER,Me.byteLength,N.STREAM_READ),A.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Ie),N.readPixels(V,ne,se,X,de.convert(Ve),de.convert(Be),0);const dt=F!==null?ce.get(F).__webglFramebuffer:null;Le.bindFramebuffer(N.FRAMEBUFFER,dt);const bt=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Kh(N,bt,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Ze),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,Me),N.deleteBuffer(Ze),N.deleteSync(bt),Me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,V=null,ne=0){const se=Math.pow(2,-ne),X=Math.floor(A.image.width*se),Me=Math.floor(A.image.height*se),Ce=V!==null?V.x:0,Ie=V!==null?V.y:0;Se.setTexture2D(A,0),N.copyTexSubImage2D(N.TEXTURE_2D,ne,0,0,Ce,Ie,X,Me),Le.unbindTexture()};const Su=N.createFramebuffer(),Mu=N.createFramebuffer();this.copyTextureToTexture=function(A,V,ne=null,se=null,X=0,Me=null){Me===null&&(X!==0?(ra("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Me=X,X=0):Me=0);let Ce,Ie,Pe,He,Ve,Be,Ze,dt,bt;const gt=A.isCompressedTexture?A.mipmaps[Me]:A.image;if(ne!==null)Ce=ne.max.x-ne.min.x,Ie=ne.max.y-ne.min.y,Pe=ne.isBox3?ne.max.z-ne.min.z:1,He=ne.min.x,Ve=ne.min.y,Be=ne.isBox3?ne.min.z:0;else{const hn=Math.pow(2,-X);Ce=Math.floor(gt.width*hn),Ie=Math.floor(gt.height*hn),A.isDataArrayTexture?Pe=gt.depth:A.isData3DTexture?Pe=Math.floor(gt.depth*hn):Pe=1,He=0,Ve=0,Be=0}se!==null?(Ze=se.x,dt=se.y,bt=se.z):(Ze=0,dt=0,bt=0);const ft=de.convert(V.format),ze=de.convert(V.type);let _t;V.isData3DTexture?(Se.setTexture3D(V,0),_t=N.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(Se.setTexture2DArray(V,0),_t=N.TEXTURE_2D_ARRAY):(Se.setTexture2D(V,0),_t=N.TEXTURE_2D),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,V.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,V.unpackAlignment);const ot=N.getParameter(N.UNPACK_ROW_LENGTH),Qt=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Xi=N.getParameter(N.UNPACK_SKIP_PIXELS),en=N.getParameter(N.UNPACK_SKIP_ROWS),ks=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,gt.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,gt.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,He),N.pixelStorei(N.UNPACK_SKIP_ROWS,Ve),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Be);const yt=A.isDataArrayTexture||A.isData3DTexture,un=V.isDataArrayTexture||V.isData3DTexture;if(A.isDepthTexture){const hn=ce.get(A),$t=ce.get(V),jt=ce.get(hn.__renderTarget),Dr=ce.get($t.__renderTarget);Le.bindFramebuffer(N.READ_FRAMEBUFFER,jt.__webglFramebuffer),Le.bindFramebuffer(N.DRAW_FRAMEBUFFER,Dr.__webglFramebuffer);for(let Si=0;Si<Pe;Si++)yt&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,ce.get(A).__webglTexture,X,Be+Si),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,ce.get(V).__webglTexture,Me,bt+Si)),N.blitFramebuffer(He,Ve,Ce,Ie,Ze,dt,Ce,Ie,N.DEPTH_BUFFER_BIT,N.NEAREST);Le.bindFramebuffer(N.READ_FRAMEBUFFER,null),Le.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(X!==0||A.isRenderTargetTexture||ce.has(A)){const hn=ce.get(A),$t=ce.get(V);Le.bindFramebuffer(N.READ_FRAMEBUFFER,Su),Le.bindFramebuffer(N.DRAW_FRAMEBUFFER,Mu);for(let jt=0;jt<Pe;jt++)yt?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,hn.__webglTexture,X,Be+jt):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,hn.__webglTexture,X),un?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,$t.__webglTexture,Me,bt+jt):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,$t.__webglTexture,Me),X!==0?N.blitFramebuffer(He,Ve,Ce,Ie,Ze,dt,Ce,Ie,N.COLOR_BUFFER_BIT,N.NEAREST):un?N.copyTexSubImage3D(_t,Me,Ze,dt,bt+jt,He,Ve,Ce,Ie):N.copyTexSubImage2D(_t,Me,Ze,dt,He,Ve,Ce,Ie);Le.bindFramebuffer(N.READ_FRAMEBUFFER,null),Le.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else un?A.isDataTexture||A.isData3DTexture?N.texSubImage3D(_t,Me,Ze,dt,bt,Ce,Ie,Pe,ft,ze,gt.data):V.isCompressedArrayTexture?N.compressedTexSubImage3D(_t,Me,Ze,dt,bt,Ce,Ie,Pe,ft,gt.data):N.texSubImage3D(_t,Me,Ze,dt,bt,Ce,Ie,Pe,ft,ze,gt):A.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,Me,Ze,dt,Ce,Ie,ft,ze,gt.data):A.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,Me,Ze,dt,gt.width,gt.height,ft,gt.data):N.texSubImage2D(N.TEXTURE_2D,Me,Ze,dt,Ce,Ie,ft,ze,gt);N.pixelStorei(N.UNPACK_ROW_LENGTH,ot),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Qt),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Xi),N.pixelStorei(N.UNPACK_SKIP_ROWS,en),N.pixelStorei(N.UNPACK_SKIP_IMAGES,ks),Me===0&&V.generateMipmaps&&N.generateMipmap(_t),Le.unbindTexture()},this.initRenderTarget=function(A){ce.get(A).__webglFramebuffer===void 0&&Se.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Se.setTextureCube(A,0):A.isData3DTexture?Se.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Se.setTexture2DArray(A,0):Se.setTexture2D(A,0),Le.unbindTexture()},this.resetState=function(){C=0,L=0,F=null,Le.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=lt._getDrawingBufferColorSpace(e),t.unpackColorSpace=lt._getUnpackColorSpace()}}const lu=new Ps(1,24,16),Mv=new tu({roughness:.32}),Ys=new Lt;class vs extends Tf{constructor(e,t=lu,n=Mv){super(t,n,e),this.count=0,this.frustumCulled=!1}put(e,t,n,s,a,r,o,c=0){Ys.position.set(e,t,n),Ys.scale.set(s,a,r),Ys.rotation.set(0,0,c),Ys.updateMatrix(),this.setMatrixAt(this.count,Ys.matrix),this.setColorAt(this.count++,new Xe(o))}flush(){this.instanceMatrix.needsUpdate=!0,this.instanceColor&&(this.instanceColor.needsUpdate=!0)}}function Tr(i,e){const t=document.createElement("canvas");t.width=t.height=i,e(t.getContext("2d"));const n=new Pf(t);return n.colorSpace=an,n}const Ev=new An({transparent:!0,depthWrite:!1,map:Tr(64,i=>{const e=i.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,"#51272799"),e.addColorStop(1,"#51272700"),i.fillStyle=e,i.fillRect(0,0,64,64)})}),wv=new Vi().rotateX(-Math.PI/2),Ja={meadow:{base:"#91dc77",spots:["#50bb6928","#e0ff8f50"],paths:["#e2f788","#eba762","#ffcf88"],speck:["#ffffcc65","#cb874320"],shadow:"#283920",trees:["#fb5279","#54c88c","#ff89ac","#fe9043","#89cf3e"],trunk:"#bd6940",cap:"#fff6d2",capTop:"#fff6db",flowers:["#fffef1","#ff83ac"],flowerCore:"#ffab26",bg:"#9ddd80",capEvery:3},honey:{base:"#d9e26a",spots:["#b7a83e2e","#fff3a050"],paths:["#f7e39a","#e8b96a","#ffdf9e"],speck:["#fff8cc70","#d9a03a26"],shadow:"#4a3a14",trees:["#ffb61e","#ffe27a","#ff9d2e","#ffd94d","#fff3b0"],trunk:"#9a6a30",cap:"#fff8dc",capTop:"#fffbe8",flowers:["#fffef1","#ffb3d9"],flowerCore:"#ff8f15",bg:"#f2e39a",capEvery:2},moon:{base:"#69b08c",spots:["#4d8a6e30","#a8e6c850"],paths:["#b8d8c8","#7fae9c","#d8e8dc"],speck:["#e8ffe870","#3f7a5c30"],shadow:"#14332a",trees:["#b48ce8","#7ad0e8","#ff9ad5","#8ce8b0","#d0b8ff"],trunk:"#5a4a72",cap:"#e8f4ff",capTop:"#f4faff",flowers:["#e8f8ff","#ffb8e8"],flowerCore:"#ffe27a",bg:"#8fd0b0",capEvery:4},frost:{base:"#cfe9f2",spots:["#ffffff30","#a8d4e830"],paths:["#ffffff","#e8f4fa","#ffffff"],speck:["#ffffff70","#b8d8e828"],shadow:"#5a7a8a",trees:["#8fd8f2","#ffffff","#b8ecff","#6fc4e8","#d8f4ff"],trunk:"#7a9ab0",cap:"#ffffff",capTop:"#ffffff",flowers:["#ffffff","#ffd8f2"],flowerCore:"#ffb8d8",bg:"#cfeaf5",capEvery:3},dusk:{base:"#e8a86a",spots:["#c97a4030","#ffd8a050"],paths:["#ffd88a","#e88a5a","#ffca7a"],speck:["#ffe8b870","#b85a3028"],shadow:"#4a2410",trees:["#ff7a4d","#ffb84d","#ff5a7a","#ffc46b","#ff9a5a"],trunk:"#7a3a20",cap:"#ffe8c8",capTop:"#fff2dc",flowers:["#fff0d8","#ff9ab8"],flowerCore:"#ff7a3a",bg:"#f2b884",capEvery:3}};function dd(i,e=ki,t=Ja.meadow){const n=new ui,s=El(77),a=Tr(2048,c=>{c.translate(1024,1024),c.scale(32,32),c.fillStyle=t.base,c.fillRect(-32,-32,64,64);for(let l=0;l<3e3;l++)c.fillStyle=l%2?t.spots[0]:t.spots[1],c.beginPath(),c.arc(s()*64-32,s()*64-32,s()*.65,0,on),c.fill();for(const[l,d]of[[5.45,t.paths[0]],[5.2,t.paths[1]],[5,t.paths[2]]])c.lineWidth=l,c.strokeStyle=d,c.beginPath(),c.moveTo(-32,-3),c.bezierCurveTo(-7,8,6,-6,32,3),c.moveTo(-2,-32),c.bezierCurveTo(7,-11,-7,12,2,32),c.stroke(),c.beginPath(),c.arc(0,0,18,0,on),c.stroke();for(let l=0;l<16e3;l++)c.fillStyle=l%2?t.speck[0]:t.speck[1],c.beginPath(),c.ellipse(s()*64-32,s()*64-32,s()*.13,.045,0,0,on),c.fill();for(const{x:l,z:d}of e){const f=c.createRadialGradient(l,d,0,l,d,1.65);f.addColorStop(0,t.shadow+"a0"),f.addColorStop(1,t.shadow+"00"),c.fillStyle=f,c.fillRect(l-2,d-2,4,4)}});n.add(new wt(new Vi(64,64).rotateX(-Math.PI/2),new An({map:a})));const r=new Map;function o(c,l){const d=Math.floor(c/9)+":"+Math.floor(l/9);let f=r.get(d);return f||(f=new vs(1700,new Ps(1,10,7)),r.set(d,f),n.add(f)),f}e.forEach(({x:c,z:l},d)=>{const f=o(c,l),p=.78+s()*.47,h=d%t.capEvery===0,v=t.trees[d%t.trees.length];f.put(c,.63,l,.31,.84,.31,h?t.cap:t.trunk),f.put(c,1.35,l,p,h?.58:p,p,v);for(let _=0;_<8;_++){const m=_*on/8,u=c+Math.cos(m)*p*.69,T=l+Math.sin(m)*p*.69;f.put(u,h?1.73:1.48,T,h?.15:.56,h?.1:.65,h?.15:.56,h?t.capTop:v)}h||f.put(c,2.05,l,.75,.65,.78,v)});for(let c=0;c<540;c++){const l=s()*58-29,d=s()*58-29;if(Math.abs(d)<2||Math.abs(l)<2)continue;const f=o(l,d);for(let p=0;p<5;p++)f.put(l+.12*Math.sin(p*on/5),.09,d+.12*Math.cos(p*on/5),.1,.06,.1,c%3?t.flowers[0]:t.flowers[1]);f.put(l,.15,d,.093,.08,.093,t.flowerCore)}for(const c of r.values())c.frustumCulled=!0,c.computeBoundingSphere(),c.flush();return i.add(n),n}const ud=Array.from({length:4},(i,e)=>Tr(256,t=>{function n(s,a,r,o,c){t.fillStyle=c,t.beginPath(),t.ellipse(s,a,r,o,0,0,on),t.fill()}t.strokeStyle="#362032",t.lineWidth=7,t.lineCap="round";for(const s of[-1,1]){const a=128+s*51;n(a+s*24,154,19,10,"#ff889d"),e===1||e===3?(t.beginPath(),t.moveTo(a-16,117),t.quadraticCurveTo(a,98,a+16,117),t.stroke()):(n(a,107,28,36,"#fffdf6"),n(a+4,110,23,31,"#35203b"),n(a+3,128,14,8,"#844265"),n(a-3,97,8,9,"white"),n(a+12,116,4,4,"white"))}e>=2?(n(128,157,21,24,"#4f2038"),n(128,169,15,9,"#ff7183")):(t.beginPath(),t.moveTo(109,151),t.quadraticCurveTo(128,175,147,151),t.stroke())}));class Tv{head=new ui;mat=new Lf({roughness:.27,clearcoat:.6});ball=new wt(lu,this.mat);face=new Zd(new $l({map:ud[0],depthWrite:!1}));geo=new Zt;pos=new cn(new Float32Array(1320*3),3);tube=new wt(this.geo,this.mat);hat=new vs(20);normal=this.pos.clone();constructor(e){this.geo.setAttribute("position",this.pos),this.geo.setAttribute("normal",this.normal);const t=[];for(let n=0;n<109;n++)for(let s=0;s<12;s++){const a=n*12+s,r=n*12+(s+1)%12;t.push(a,a+12,r,r,a+12,r+12)}this.geo.setIndex(t),this.mat.side=Pn,this.tube.frustumCulled=!1,this.head.add(this.ball,this.face,this.hat),this.head.rotation.x=-.82,this.face.position.z=1.02,this.face.scale.setScalar(1.94),e.add(this.head,this.tube)}draw(e,t,n,s,a){const r=e.radius,o=e.path,c=e.count;this.mat.color.set(e.ice>0?"#adfaff":n),this.head.position.set(e.x,r,e.z),this.head.scale.setScalar(r),this.ball.scale.set(1.08,.96+Math.sin(t*4)*.025+(e.meal<.18?.08:0),1),this.face.material.map=ud[a?3:e.meal<.22?2:(t+e.id)%3.7<.14?1:0],this.face.position.x=Math.cos(e.angle)*.11;const l=this.hat;if(l.count=0,!e.id){if(e.level<3)l.put(-.19,1.08,0,.33,.14,.18,"#80d725",-.5),l.put(.16,1.14,0,.17,.35,.17,"#b3f62f",-.6);else{l.put(0,.98,0,.52,.16,.4,"#ffb31b");for(let f=-1;f<=1;f++)l.put(f*.32,1.13,0,.14,f?.24:.35,.15,e.level===3?"#ff6aa4":"#ffdc33")}const d=g.active;if(d){const f=nr[d],p=d===1?5:d===6?6:d+2;for(let h=0;h<p;h++){const v=2*Math.PI*h/p;l.put(.42+.15*Math.cos(v),.87+.15*Math.sin(v),.43,.12,.065,.09,d===5?nr[h%8]:f,v)}l.put(.42,.87,.53,.1,.1,.09,d===4?"#fff5b1":"#ffe355")}l.flush()}s.put(e.x,.015,e.z,3*r,1,2.8*r,"white");for(let d=0;d<=c;d++){const f=o[Math.max(0,d-1)],p=o[d],h=o[Math.min(c,d+1)],v=Math.atan2(h.z-f.z,h.x-f.x),_=r*.69*Math.sqrt(1-(d/c)**4)*(1+.25*Math.exp(-((e.meal*26-d)**2)/5));d%3===0&&s.put(p.x,.01,p.z,_*2.6,1,_*2.6,"white");for(let m=0;m<12;m++){const u=m*on/12,T=-Math.sin(v)*Math.cos(u),S=Math.sin(u),x=Math.cos(v)*Math.cos(u);this.pos.setXYZ(d*12+m,p.x+_*T,.05+_*(1+S),p.z+_*x),this.normal.setXYZ(d*12+m,T,S,x)}}this.geo.setDrawRange(0,c*72),this.pos.needsUpdate=this.normal.needsUpdate=!0}}const Av=["#ff3e83","#ffb501","#458aff","#ffce00"];class Cv{quality="Medium";renderer=new Sv({antialias:!0,canvas:document.querySelector("canvas")});scene=new Lc;world;worldKey="";mechSrc=null;mechGroup=new ui;mechPortals=[];mechMovers=[];camera=new fr(-1,1,1,-1,.1,180);models=[];drops=new vs(3e3,new Ps(1,14,10));blocks=new vs(100,new Ns);shadows=new vs(1200,wv,Ev);bits=new vs(420,new Vl,new An);particles=[];shield=new wt(new Ps(1,32,20),new An({transparent:!0,opacity:.2,color:"#adffff",depthWrite:!1}));ring=new wt(new Wl(.98,1,64).rotateX(-Math.PI/2),new An({color:"#ffffc2",transparent:!0,opacity:.65}));zoom=1;cx=0;cz=0;scale=1;labels=[];post=new Lc;screenCamera=new fr(-1,1,1,-1,0,2);target=new bi(1,1,{samples:2});constructor(){this.post.add(new wt(new Vi(2,2),new Qn({depthTest:!1,depthWrite:!1,uniforms:{frame:{value:this.target.texture}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`uniform sampler2D frame;varying vec2 v;
 void main(){vec3 c=texture2D(frame,v).rgb;vec3 glow=vec3(0.);
 for(int i=0;i<6;i++){float a=float(i)*1.0472;glow+=max(texture2D(frame,v+vec2(cos(a),sin(a))*.004).rgb-.77,vec3(0.));}
 vec2 q=v-.5;gl_FragColor=vec4((c+glow*.065)*(1.-.32*dot(q,q)),1.);
 #include <colorspace_fragment>
 }`})));const e=new Of("#fff4dd",2.1);e.position.set(-4,8,4),this.scene.add(e,new Uf(16775935,16766650,1.8),this.drops,this.blocks,this.shadows,this.bits,this.shield,this.ring),this.world=dd(this.scene,ki,Ja.meadow),this.scene.add(this.mechGroup);for(let t=0;t<9;t++)this.models.push(new Tv(this.scene));this.scene.background=new Xe("#9ddd80");for(let t=0;t<32;t++){const n=Tr(128,a=>{a.fillStyle="white",a.beginPath(),a.arc(64,64,58,0,on),a.fill(),a.fillStyle=ir[t%8],a.beginPath(),a.arc(64,64,52,0,on),a.fill(),a.fillStyle="#422044",a.font="bold 34px sans-serif",a.textAlign="center",a.textBaseline="middle",a.fillText(Al[t%8],64,66,94)}),s=new Zd(new $l({map:n}));this.labels.push(s),this.scene.add(s)}this.resize(),addEventListener("resize",()=>this.resize())}setQuality(e){e!==this.quality&&(this.quality=e,this.resize())}setWorld(e,t){const n=t+":"+e.length+":"+e.slice(0,5).map(a=>a.x.toFixed(1)+","+a.z.toFixed(1)).join(";");if(n===this.worldKey)return;this.worldKey=n;const s=Ja[t]??Ja.meadow;this.scene.remove(this.world),this.world.traverse(a=>{const r=a;r.geometry?.dispose();const o=r.material;o?.map?.dispose(),o?.dispose()}),this.world=dd(this.scene,e,s),this.scene.background=new Xe(s.bg)}resize(){const e={Low:1,Medium:innerWidth<750?1.3:1.65,High:2.5};this.renderer.setPixelRatio(Math.min(devicePixelRatio,e[this.quality])),this.renderer.setSize(innerWidth,innerHeight)}syncMechanics(e){if(this.mechSrc!==e){this.mechSrc=e;for(const t of[...this.mechGroup.children])this.mechGroup.remove(t),t.traverse(n=>{const s=n;s.geometry?.dispose();const a=s.material;a?.map?.dispose(),a?.dispose()});this.mechPortals=[],this.mechMovers=[];for(const t of e.portals){const n=new ui,s=new wt(new ql(t.r,.16,10,28).rotateX(-Math.PI/2),new An({color:t.color}));s.position.y=.3;const a=new wt(new hr(t.r*.92,24).rotateX(-Math.PI/2),new An({color:t.color,transparent:!0,opacity:.28,depthWrite:!1}));a.position.y=.06,n.add(s,a),n.position.set(t.x,0,t.z),this.mechGroup.add(n),this.mechPortals.push(n)}for(const t of e.movers){const n=new wt(new Hl(.95,0),new Df({color:"#8a7a68"}));n.position.y=.95,this.mechGroup.add(n),this.mechMovers.push(n)}for(const t of e.iceZones){const n=new wt(new hr(t.r,28).rotateX(-Math.PI/2),new An({color:"#bfe9ff",transparent:!0,opacity:.32,depthWrite:!1}));n.position.set(t.x,.04,t.z),this.mechGroup.add(n)}}}draw(e,t,n,s){const a=e.player,r=this.camera,o=innerWidth<innerHeight*.95,c=innerWidth/innerHeight;this.syncMechanics(e),this.mechPortals.forEach((S,x)=>{const I=1+.07*Math.sin(t*3+x*1.7);S.scale.set(I,1,I)}),e.movers.forEach((S,x)=>{const I=this.mechMovers[x];I&&(I.position.set(S.x,.95,S.z),I.rotation.y=t*S.speed+S.phase,I.rotation.x=Math.sin(e.time*S.speed+S.phase)*S.range/.95)});const l=n?o?6.6:Math.min(15,9.7*c/1.55+2):Math.max(11,c*10)*this.zoom*(e.event===3?.81:1)*(1+a.level*.048),d=l/c;this.scale=innerWidth/l;const f=n?1:1-Math.exp(-s*8);this.cx+=((n?o?-.35:-l*.2:a.x)-this.cx)*f,this.cz+=((n?o?d*.21:0:a.z)-this.cz)*f,r.left=-l/2,r.right=l/2,r.top=d/2,r.bottom=-d/2,r.updateProjectionMatrix(),r.position.set(this.cx,42,this.cz+39),r.lookAt(this.cx,0,this.cz),r.updateMatrixWorld();const p=this.drops,h=this.blocks,v=this.shadows,_=this.bits;p.count=h.count=v.count=_.count=0;let m=0;for(const S of e.food){const{x,z:I,kind:C}=S,L=C>=4&&C<12?this.labels[m++]:null;if(L&&(L.visible=!1),S.wait>0||Math.abs(x-this.cx)>l/2+1||Math.abs(I-this.cz)>d*.7+2||n&&mt(S,a)<1.8)continue;const F=.31+.065*Math.sin(t*3+x*7);if(v.put(x,.01,I,.95,1,.78,"white"),C<4){const M=C===3?.23:.16;if(p.put(x,F,I,M,M,M,Av[C]),p.put(x-.05,F+M*.85,I+.045,.053,.033,.047,"#ffffff"),C===3)for(const E of[-1,1])p.put(x+.27*E,F,I,.105,.16,.13,"#ff8f15",E*.4)}else if(L)L.visible=!0,L.position.set(x,F+.25,I),L.scale.setScalar(.83+.05*Math.sin(t*4+x));else{h.put(x,.34,I,1,.61,.65,"#e94954");for(const M of[-.36,.36])h.put(x+M,.34,I,.1,.67,.7,"#ffbb16");h.put(x,.36,I,1.04,.1,.72,"#ffce35"),h.put(x,.31,I+.39,.21,.26,.07,"#ffe944")}}for(const S of e.snakes){const x=this.models[S.id];if(x.head.visible=x.tube.visible=!S.id||!n&&Math.abs(S.x-a.x)<l*.5+19&&Math.abs(S.z-a.z)<d+19,!x.head.visible)continue;if(n){a.radius=o?1:1.25;for(let L=0;L<a.path.length;L++)a.path[L].x=-L*.18,a.path[L].z=.39*Math.sin(L*.24+t*1.7)+L*.045}const I=g.active,C=I===5?`hsl(${Math.floor(t*100)%360},85%,60%)`:nr[I];if(!S.id&&!n&&this.particles.length<380&&Math.floor(t*24)!==Math.floor((t-s)*24)){const L=S.path[S.count-2];this.particles.push({x:L.x,z:L.z,color:C,a:t*13,t:0})}x.draw(S,t,!S.id&&e.power>=0?ir[e.power]:S.id?vd[e.team?[0,1,4][S.id%3]:S.id]:C,v,!S.id&&e.hit>0)}this.shield.visible=!n&&(a.safe>0||e.active[1]>0),this.shield.position.set(a.x,a.radius,a.z),this.shield.scale.setScalar(a.radius*1.42),this.ring.visible=e.magnet>0,this.ring.position.set(a.x,.05,a.z),this.ring.scale.setScalar(e.magnet);for(const S of e.shots)p.put(S.x,.55,S.z,.27,.27,.27,"#ff4c12");for(const S of e.effects)for(let x=0;x<12&&this.particles.length<410;x++)this.particles.push({...S,a:x*on/12,t:0});e.effects.length=0,this.particles=this.particles.filter(S=>(S.t+=s)<.55);for(const S of this.particles){const x=.09*(1-S.t/.55);_.put(S.x+Math.cos(S.a)*S.t*2,.4+4*S.t-7*S.t**2,S.z+Math.sin(S.a)*S.t*2,x,x*1.7,x,S.color,S.t*8)}for(const S of[p,h,v,_])S.flush();const u=this.renderer;u.info.autoReset=!1,u.info.reset();const T=innerWidth>760&&this.quality!=="Low";T&&(this.target.setSize(u.domElement.width,u.domElement.height),u.setRenderTarget(this.target)),u.render(this.scene,r),T&&(u.setRenderTarget(null),u.render(this.post,this.screenCamera))}}const hd=[{name:"Eat Apples",goal:20,amt:50},{name:"Match Score",goal:5e3,amt:100},{name:"Finish Matches",goal:3,amt:80},{name:"Collect Stars",goal:10,amt:60},{name:"Use Speed Boosts",goal:5,amt:40}],Rv=[[186,479,120,120],[455,349,120,120],[657,404,120,120],[902,512,120,120],[1115,433,120,120]],Wa=(i,e)=>`${(i/e*100).toFixed(2)}%`,Pv=(i,e,t,n)=>`left:${Wa(i,1376)};top:${Wa(e,768)};width:${Wa(t,1376)};height:${Wa(n,768)}`;function Lv(){const i=new Date().toDateString(),e=Number(g.days[i])||0,t=Number(g.claims.keys)||0,n=g.claims,s=r=>n.daily===i&&Number(n[`daily${r}`])||0,a=[s("fruit"),s("score"),e,n.starDate===i&&Number(n.stars)||0,s("boost")];return{period:i,runs:e,keys:t,values:a}}function fd(){const i=document.getElementById("dailyBox"),e=document.getElementById("dailyStage");function t(){const{period:n,values:s}=Lv(),a=hd.map((r,o)=>{const c=g.claims[`4:${o}`]===n,l=!c&&s[o]>=r.goal;return{claimed:c,ready:l,frac:c?1:Math.min(1,s[o]/r.goal)}});e.innerHTML="",hd.forEach((r,o)=>{const[c,l,d,f]=Rv[o],p=a[o],h=document.createElement("button");h.className="dailyBadge ghost"+(p.ready?" ready":"")+(p.claimed?" claimed":""),h.style.cssText=Pv(c,l,d,f),h.textContent=String(o+1),h.title=`${r.name} ${s[o].toLocaleString("en-US")}/${r.goal.toLocaleString("en-US")} · +${r.amt} coins`+(p.claimed?" · Claimed":p.ready?" · Tap to claim":""),h.setAttribute("aria-label",h.title),h.onclick=async()=>{const v=`${s[o].toLocaleString("en-US")}/${r.goal.toLocaleString("en-US")}`;if(p.claimed){await Ut({title:r.name,message:`Progress ${v} · Reward +${r.amt} coins

Already claimed today. Come back tomorrow!`,confirmLabel:"OK"});return}if(!p.ready){await Ut({title:r.name,message:`Progress ${v} · Reward +${r.amt} coins

Keep playing — finish this quest to claim your reward.`,confirmLabel:"Got it"});return}!await sr({title:r.name,message:`Progress ${v} complete!

Claim +${r.amt} coins?`,confirmLabel:"Claim"})||g.claims[`4:${o}`]===n||(g.coins+=r.amt,g.earned+=r.amt,g.claims[`4:${o}`]=n,g.awardXP(15),g.save(),Es(),t())},e.append(h)})}document.getElementById("dailyBack").onclick=()=>i.close(),t(),i.open||i.showModal()}const Dv={24:[1376,768,{0:[1030,166,190,84],1:[1030,282,190,84],2:[1030,398,190,84],3:[1030,514,190,84],4:[1030,630,190,84],back:[0,0,140,100],clock:[1025,61,236,42],icon0:[480,160,92,91],title0:[583,163,340,49],bar0:[584,212,318,38],icon1:[480,276,92,91],title1:[583,279,340,49],bar1:[584,328,318,38],icon2:[480,392,92,91],title2:[583,395,340,49],bar2:[584,444,318,38],icon3:[480,508,92,91],title3:[583,511,340,49],bar3:[584,560,318,38],icon4:[480,624,92,91],title4:[583,627,340,49],bar4:[584,676,318,38]}],25:[1376,768,{0:[747,166,158,84],1:[747,282,158,84],2:[747,398,158,84],3:[747,514,158,84],back:[0,0,140,100],clock:[1130,40,203,42],icon0:[265,160,92,91],title0:[360,163,340,49],bar0:[362,216,291,38],icon1:[265,276,92,91],title1:[360,279,340,49],bar1:[362,332,291,38],icon2:[265,392,92,91],title2:[360,395,340,49],bar2:[362,448,291,38],icon3:[265,508,92,91],title3:[360,511,340,49],bar3:[362,564,291,38],week:[285,672,105,43],track:[425,665,510,26]}],26:[1376,768,{0:[563,417,229,41],1:[804,417,229,41],2:[1045,417,229,41],3:[563,659,229,41],4:[804,659,229,41],5:[1045,659,229,41],back:[0,0,140,100],total:[570,162,241,48],track:[813,160,452,55],icon0:[563,225,229,125],title0:[563,350,229,67],icon1:[804,225,229,125],title1:[804,350,229,67],icon2:[1045,225,229,125],title2:[1045,350,229,67],icon3:[563,467,229,125],title3:[563,592,229,67],icon4:[804,467,229,125],title4:[804,592,229,67],icon5:[1045,467,229,125],title5:[1045,592,229,67]}],27:[1376,768,{0:[348,456,111,38],1:[466,456,111,38],2:[584,456,111,38],3:[702,456,111,38],4:[820,456,111,38],5:[938,456,111,38],6:[1056,456,111,38],back:[0,0,140,100],icon0:[348,301,111,155],icon1:[466,301,111,155],icon2:[584,301,111,155],icon3:[702,301,111,155],icon4:[820,301,111,155],icon5:[938,301,111,155],icon6:[1056,301,111,155],sign:[588,534,330,105]}],28:[1376,768,{0:[523,511,173,68],1:[708,511,173,68],2:[893,511,173,68],3:[1078,511,173,68],back:[0,0,140,100],clock:[932,174,118,50],track:[544,232,692,36],icon0:[523,301,173,205],icon1:[708,301,173,205],icon2:[893,301,173,205],icon3:[1078,301,173,205]}],29:[1376,768,{0:[500,590,270,145],1:[770,590,270,145],2:[1040,590,270,145],back:[0,0,140,100],clock:[776,133,240,47],open:[613,482,279,105],key:[909,482,277,105]}],30:[1376,768,{0:[530,120,260,85],1:[790,120,260,85],2:[1050,120,260,85],back:[0,0,140,100],local:[500,625,810,90]}],31:[1376,768,{0:[530,120,260,85],1:[790,120,260,85],2:[1050,120,260,85],back:[0,0,140,100],local:[500,625,810,90]}],32:[1376,768,{0:[530,120,260,85],1:[790,120,260,85],2:[1050,120,260,85],back:[0,0,140,100],local:[500,625,810,90]}],33:[1376,768,{back:[0,0,140,100],balance:[1173,39,117,59],invite0:[847,238,191,63],invite1:[847,321,191,63],invite2:[847,404,191,63],invite3:[847,487,191,63],chat:[185,500,365,220],play:[600,565,390,135]}],34:[1024,575,{0:[313,391,185,65],1:[618,391,185,65],back:[0,0,104,75],event:[326,223,166,26],icon0:[298,250,218,134],icon1:[603,250,219,134]}],35:[1024,578,{0:[210,324,168,146],1:[403,324,169,146],2:[597,324,168,146],back:[0,0,104,75],profile:[100,15,84,57],balance:[880,21,84,43],pass:[819,241,201,203],rewards:[272,489,498,79]}],42:[1024,572,{0:[372,150,461,77],1:[372,236,461,78],2:[372,322,461,78],back:[0,0,104,74],agree:[292,401,70,59],exit:[294,469,205,82],continue:[499,469,245,82]}]};function Iv(i,e,t,n,s,a,r,o){const[c,l,d]=Dv[String(e)],f=document.createElement("section");f.className="gardenPage clubScene",f.dataset.scene=String(e),i.dataset.frame=String(e),i.style.setProperty("--sceneRatio",String(c/l)),f.style.cssText=`aspect-ratio:${c}/${l};background:url(/club-art/${e}.png) center/100% 100%`,i.replaceChildren(f);const p={};for(const[C,[L,F,M,E]]of Object.entries(d)){const U=/^(icon|title)/.test(C),G=document.createElement(U?"span":"button");G.style.cssText=`left:${100*L/c}%;top:${100*F/l}%;width:${100*M/c}%;height:${100*E/l}%;background:url(/club-art/${e}-${C}.png) 0 0/100% 100%`,G.dataset.part=C,U&&G.setAttribute("aria-hidden","true"),p[C]=G,f.append(G)}p.track&&(p.track.disabled=!0);const h=g.claims;function v(C,L,F=!1){const M=p[C];M.setAttribute("aria-label",L);const E=document.createElement("strong");return E.textContent=L,E.setAttribute("aria-hidden","true"),E.className="baked",M.append(E),F&&(M.className="bakedBox"),M}function _(C,L,F){const M=p[C];M.dataset.page=String(F),M.setAttribute("aria-label",L)}_("back","Back",-1),e>=33&&v("back","Back");const m=document.createElement("output");m.setAttribute("role","status"),f.append(m),m.textContent=o;const u=(C,L=0)=>{g.coins+=C,g.earned+=C,g.gems+=L};function T(C,L,F,M,E,U=n){const G=h[L]===U,q=G?"Claimed":M?"Claim":"Locked",ee=p[C],le=!G&&((e===24?[!1,!0,!0,!1,!1]:e===25?[!1,!1,!0,!1]:[])[Number(C)]===M||e===27&&M||e===34&&M||e===28&&C===1&&M);return e!==35&&!le&&v(C,[26,29].includes(e)?`${F} · ${q}`:q,!0),ee.setAttribute("aria-label",`${F} · ${q}`),ee.title=F,ee.disabled=G||!M,ee.disabled||(ee.dataset.act=L,t.set(L,()=>{h[L]!==U&&(E(),h[L]=U,L.startsWith("goal")?g.awardXP(25):/^[456]:/.test(L)&&g.awardXP(15))})),ee}function S(C,L,F){const M=document.createElement("progress");M.max=F,M.value=Math.min(L,F),C.append(M)}const x={0:12,1:8,2:12,3:12,4:13,5:12,6:12,7:12,8:12,9:13,E:12,N1:14,N2:14,D1:14,D2:14,S:13,I:5,H:13};function I(C,L){const F=document.createElement("span");F.className="countdown",F.setAttribute("aria-hidden","true");const M=(q,ee)=>{const ue=document.createElement("img");ue.src=`/club-art/digits34b/${q}.png`,ue.alt="",ue.style.left=ee+"px",F.append(ue)};for(const[q,ee]of[["c_E",10],["c_N1",21],["c_D1",36],["c_S",48],["c_I",65],["c_N2",70]])M(q,ee);const E=String(C),U=String(L);let G=100-x[E[E.length-1]];for(let q=E.length-1;q>=0;q--)M("c_"+E[q],G),G-=x[E[q]];M("c_D2",99),G=138-x[U[U.length-1]];for(let q=U.length-1;q>=0;q--)M("c_"+U[q],G),G-=x[U[q]];return M("c_H",138),F}if(e===24||e===25||e===28){const C=document.createElement("time");e===28&&(C.dataset.online="1"),p.clock.className="bakedBox",p.clock.append(C),C.className="baked",C.setAttribute("aria-hidden","true"),p.clock.disabled=!0}if(e===24||e===25){const C=e===24,L=C?"daily":"weekly",F=q=>h[L]===n&&Number(h[L+q])||0,M=C?[F("fruit"),F("score"),s,Number(h.starDate===n?h.stars:0)||0,F("boost")]:[F("wins"),F("fruit"),F("score"),F("team")],E=C?[20,5e3,3,10,5]:[10,500,1e4,5],U=C?["Eat Apples","Match Score","Finish Matches","Collect Stars","Use Speed Boosts"]:["Win Matches","Eat Apples","Match Score","Team Battles"];let G=0;if(M.forEach((q,ee)=>{const ue=(C?[50,100,80,60,40]:[10,500,200,8])[ee],le=!C&&(ee===0||ee===3);T(ee,`${C?4:5}:${ee}`,`${U[ee]} ${q}/${E[ee]} · ${ue}${le?"gems":"coins"}`,q>=E[ee],()=>le?u(0,ue):u(ue));const xe=v("bar"+ee,`${q.toLocaleString("en-US")} / ${E[ee].toLocaleString("en-US")}`,!0);xe.disabled=!0,S(xe,q,E[ee]),G+=Math.min(1,q/E[ee])}),!C){const q=Math.floor(G*25);v("week",`${q}%`,!0).disabled=!0,S(p.track,q,100);for(const ee of[20,40,60,80]){const ue="milestone"+ee,le=document.createElement("button");le.className="milestone",le.style.left=30+ee*.43+"%",le.setAttribute("aria-label",`${ee}% · Key`),le.textContent=h[ue]===n?"Claimed":"",le.disabled=h[ue]===n||q<ee,le.dataset.act=ue,le.disabled||t.set(ue,()=>{h[ue]=n,h.keys=String((Number(h.keys)||0)+1)}),f.append(le)}}}if(e===26){const C=[g.candy,g.candy,g.longest,g.earned,g.wins,g.best],L=[1,1e3,150,1e4,200,2e4];let F=0;C.forEach((E,U)=>{const G=["First Bite","Apple Hunter","Marathon","Coin Collector","Champion","Legend"][U],q=T(U,"goal"+U,`${G} · ${E}/${L[U]} · 50 coins`,E>=L[U],()=>u(50),"once");U>=3&&E<L[U]?(q.replaceChildren(),v(U,`${E.toLocaleString("en-US")} / ${L[U].toLocaleString("en-US")}`,!0),S(q,E,L[U])):U<3&&E>=L[U]&&!q.disabled&&(q.replaceChildren(),q.className="",q.style.backgroundImage=`url(/club-art/${e}-${U}.png)`),F+=Math.min(1,E/L[U])});const M=Math.round(F*100/6);v("total",`Completion ${M}%`,!0),S(p.track,M,100)}if(e===27){const C=new Date;C.setDate(C.getDate()-1);const L=h.sign===n,F=L||h.sign===C.toDateString()?Number(h.streak??g.stamps):0,M=L?(F+6)%7:F%7;["2 Apples","100 Coins","3 Stars","200 Coins","5 Gems","500 Coins","150 Coins + Key"].forEach((U,G)=>{const q=G<M+Number(L)?"Claimed":G===M?"Today":"Not yet";q!==(G<3?"Claimed":G===3?"Today":"Not yet")&&v(G,q,!0),p[G].disabled=!0,p[G].ariaLabel=`Day ${G+1} · ${U} · ${q}`}),T("sign","sign","Consecutive Check-Ins",!0,()=>{g.stamps++,h.streak=String(F+1),u([0,100,0,200,0,500,150][M],M===4?5:0),M||(h.apples=String((Number(h.apples)||0)+2)),M===2&&(h.stars=String((h.starDate===n?Number(h.stars):0)+3),h.starDate=n),M===6&&(h.keys=String((Number(h.keys)||0)+1))})}if(e===28&&[5,15,30,60].forEach((C,L)=>{T(L,"online"+(L+1),`${C} min · ${["1 Apple","100 Coins","5 Gems","Chest Key"][L]}`,g.online>=C*60,()=>{L===0&&(h.apples=String((Number(h.apples)||0)+1)),L===1&&u(100),L===2&&u(0,5),L===3&&(h.keys=String((Number(h.keys)||0)+1))}),L===0&&S(p.track,g.online,3600)}),e===29){const C=Number(h.keys)||0;["Silver","Gold","Rainbow"].forEach((F,M)=>{const E=p[M];E.ariaLabel=`${F} Chest · ${[60,100,150][M]} coins`,E.onclick=()=>r(M),E.setAttribute("aria-pressed",String(M===a))}),v("clock",`Today's Matches ${s} · Keys ${C}`,!0).disabled=!0,T("open","chest",`Free · ${[1,3,5][a]} Matches`,s>=[1,3,5][a],()=>u([60,100,150][a]));const L=v("key",`Use ${a+1} Key${a?"s":""}`,!0);L.disabled=C<=a||h.chest===n,L.disabled||(L.dataset.act="keyOpen",t.set("keyOpen",()=>{h.chest=n,h.keys=String(C-a-1),u([60,100,150][a])}))}if(e===35&&(g.coins!==1250&&v("balance",g.coins.toLocaleString("en-US"),!0),_("balance",`${g.coins} Coins · Shop`,9)),e===34){const C=`${Math.min(s,5)}/5 Matches`;if(!h.eventEnd){const G=new Date;G.setDate(G.getDate()+3),h.eventEnd=G.toISOString(),g.save()}const L=+new Date(h.eventEnd),F=Math.max(0,L-Date.now()),M=Math.floor(F/864e5),E=Math.floor(F%864e5/36e5),U=p.event;U.disabled=!0,U.className="",U.setAttribute("aria-label",`Garden Event · Today ${C} · ${M}d ${E}h left`),U.title=U.getAttribute("aria-label"),M===2&&E===14?U.classList.add("refcount"):U.append(I(M,E)),T(0,"festival",`Spring Festival · ${C} · 1500 coins + 5 seeds`,s>=5,()=>{u(1500),g.seeds+=5}),T(1,"welcome","Newcomer Pack · 200 gems + Starter Skin",!0,()=>{u(0,200),g.owned.includes(1)||g.owned.push(1)},"once")}if(e===35){const C=`${g.name} Lv.${g.level}`;C==="Player Lv.3"?p.profile.setAttribute("aria-label",C):v("profile",C,!0),p.profile.disabled=!0;const L=Math.max(0,Math.min(1,(g.xp-100)/125)),F=document.createElement("span");F.className="xpfill",F.setAttribute("aria-hidden","true"),F.style.width=`${Math.round(50*L)}px`,f.append(F),v("pass","Premium Pass · Coming soon",!0).disabled=!0,_("rewards","Local Rankings",8),p.rewards.title="Local Rankings",[10,20,40].forEach((M,E)=>T(E,`6:${E}`,`This Month ${Math.min(s,M)}/${M} · ${M*10} coins`,s>=M,()=>u(M*10)))}if(e===42){p[0].setAttribute("aria-label","Terms of Service"),p[0].onclick=()=>{Ut({message:`Snake Bloom — local version terms

• Your progress, coins and unlocks are stored only in this browser. Clearing site data deletes them.
• This version offers no purchases with real money and charges nothing.
• Play is free and no server account is required.
• Please do not tamper with local save data using automated tools.`})},p[1].setAttribute("aria-label","Privacy Policy"),p[1].onclick=()=>{Ut({message:`Privacy — local version

• This game does not collect, send or sell personal data. There is no server account.
• Game progress and your optional local sign-in are stored only in this browser.
• Clearing site data deletes everything stored here.`})},v(2,"Age Verification · Not Required",!0).disabled=!0;const C=p.agree;C.type="button",C.setAttribute("aria-label","Local data notice acknowledgement"),C.title="Local data notice acknowledgement",C.setAttribute("role","checkbox"),C.setAttribute("aria-checked",String(h.legalAgree==="1")),C.onclick=L=>{L.stopPropagation();const F=C.getAttribute("aria-checked")!=="true";C.setAttribute("aria-checked",String(F)),F?h.legalAgree="1":delete h.legalAgree,g.save()},_("exit","Back",-1),v("continue","Local Guest · No Account Service",!0).disabled=!0}}const fs=[["Daily Gift","100 Coins + 3 Seeds"],["Garden Update","Your garden now keeps seeds from Daily Gifts. Come back tomorrow for another gift!"],["Team Invitation","Join a local match with AI teammates. Choose Play, then Team Battle."]];function Nv(i,e,t,n,s){const a=e<3;i.dataset.frame=a?"37":"40",a||(e-=3);const r=document.createElement("div");r.id="inbox",i.replaceChildren(r);function o(u,T,S,x,I,C,L=""){const F=document.createElement(L?"button":"div");if(F.id=u,F.setAttribute("aria-label",T),F.style.cssText=`--x:${S};--y:${x};--w:${I};--h:${C}`,L){const[M,E]=L.split(":");F.dataset[M]=E}else F.setAttribute("role","img");return r.append(F),F}const c=g.coins.toLocaleString("en-US"),l=o("mailBalance",`${c} Coins`,a?1178:1176,45,a?101:112,41);if(a?l.textContent=c:g.coins!==1250&&(l.appendChild(document.createElement("span")).textContent=c),l.style.fontSize=`${Math.min(2.2,11/c.length)}cqw`,a){o("mailPlayer",g.name,160,45,150,36).textContent=g.name;const u=`Lv. ${g.level}`;o("mailLevel",u,156,84,184,33).textContent=u,o("mailRecharge","Earn Coins & Gems",1278,22,82,78,"page:10"),["Mail","News","System"].forEach((x,I)=>{const C=o(`mailTab${I}`,x,320,224+I*75,190,I===2?74:75,`category:${I}`);C.setAttribute("aria-pressed",String(e===I)),e&&(C.textContent=x)});const T=o("mailPreview",fs[t][0],532,238,503,150,`mail:${t}`);T.dataset.category=String(e+3),T.textContent=t?fs[t].join(`
`):n?"Claimed":fs[0][1],fs.forEach(([x],I)=>{if(e&&e!==I)return;const C=o(`mailRow${I}`,x,532,388+(e?0:I)*55,503,55,`mail:${I}`);C.dataset.category=String(e+3),C.style.backgroundPositionY=`${-(388+I*55)*100/1376}cqw`});const S=o("mailClaim","Claim All",595,628,205,49,"act:inbox");n&&(S.disabled=!0,S.textContent="Claimed",S.removeAttribute("aria-label")),o("mailBack","Back",905,628,143,55,"page:-1"),r.appendChild(document.createElement("output")).textContent=s;return}o("mailBack","Back",20,18,225,98,`category:${e}`),o("mailRecharge","Earn Coins & Gems",1290,24,76,79,"page:10");const d=[210,548,818,1108];["Mail","News","System"].forEach((u,T)=>{const S=o(`mailTab${T}`,u,d[T],132,d[T+1]-d[T],78,`category:${T+3}`);S.dataset.mail=String(T),S.setAttribute("aria-pressed",String(e===T)),e&&(S.textContent=u.toUpperCase())});const f=[230,353,468,581];fs.forEach(([u],T)=>{const S=o(`mailRow${T}`,u,230,f[T],408,f[T+1]-f[T],`mail:${T}`);S.setAttribute("aria-pressed",String(t===T)),e&&e!==T&&(S.hidden=!0),t&&!T&&(S.textContent=u,S.className="giftIdle"),t&&t===T&&(S.className="current")});const[p,h]=fs[t],v=o("mailDetail",`${p}: ${h}`,655,235,495,415);t&&(v.textContent=`${p}

${h}`);const _=o("mailClaim","Claim All",248,594,369,86,"act:inbox");n&&(_.disabled=!0,_.textContent=`Claimed · ${g.seeds} Seeds`,_.removeAttribute("aria-label"));const m=document.createElement("output");m.textContent=s,r.append(m)}const Ot=[{name:"Sunflower",icon:"🌻",seeds:5,grow:20,coins:40,seedBack:6,gems:0},{name:"Tulip",icon:"🌷",seeds:8,grow:30,coins:65,seedBack:9,gems:0},{name:"Berry Bush",icon:"🫐",seeds:12,grow:45,coins:100,seedBack:14,gems:1},{name:"Starfruit",icon:"⭐",seeds:20,grow:60,coins:150,seedBack:24,gems:2}],Uv=12;function pn(i,e,t,n=0){return{t:i,at:i<0?0:t-e,w:n}}function _o(i){return[pn(1,8e3,i),pn(0,5e3,i),pn(2,2e4,i),pn(0,25e3,i),pn(1,12e3,i),pn(0,25e3,i),pn(0,25e3,i),pn(-1,0,i),pn(1,3e3,i),pn(1,31e3,i),pn(-1,0,i),pn(2,46e3,i)]}function Fv(i,e){if(!i)return _o(e);try{const t=JSON.parse(i);return!Array.isArray(t)||t.length!==Uv?_o(e):t.map(n=>{const s=n,a=Number(s?.t),r=Number(s?.at);return!Number.isInteger(a)||a<-1||a>=Ot.length||!Number.isFinite(r)||r<0?{t:-1,at:0,w:0}:{t:a,at:a<0?0:r,w:s?.w?1:0}})}catch{return _o(e)}}function kv(i){return JSON.stringify(i.map(e=>({t:e.t,at:e.t<0?0:Math.round(e.at),w:e.w?1:0})))}function li(i,e){return i.t<0?"empty":e-i.at>=Ot[i.t].grow*1e3?"ready":"growing"}function Za(i,e){return i.t<0?0:Math.max(0,Math.ceil((i.at+Ot[i.t].grow*1e3-e)/1e3))}function Ov(i,e,t,n,s){const a=Ot[t],r=e[n];if(!a||!r)return"Invalid bed.";if(r.t>=0){const o=Ot[r.t];return`${o.icon} ${o.name} is already growing in this bed.`}return i.seeds<a.seeds?`Not enough seeds — ${a.name} needs ${a.seeds} seeds. Earn seeds from check-ins and daily gifts.`:(i.seeds-=a.seeds,e[n]={t,at:s,w:0},`Planted ${a.icon} ${a.name} · ready in ${a.grow}s`)}function Bv(i,e,t,n){const s=e[t];if(!s||s.t<0)return"This bed is empty.";const a=Ot[s.t];return li(s,n)!=="ready"?`${a.icon} ${a.name} needs ${Za(s,n)}s more to be ready.`:(e[t]={t:-1,at:0,w:0},i.coins+=a.coins,i.gems+=a.gems,i.seeds+=a.seedBack,`Harvested ${a.icon} ${a.name} · +${a.coins} coins${a.gems?` · +${a.gems} gems`:""} · +${a.seedBack} seeds`)}function zv(i,e){let t=0;return i.forEach((n,s)=>{n.t>=0&&!n.w&&li(n,e)==="growing"&&(i[s]={t:n.t,at:n.at-Ot[n.t].grow*500,w:1},t++)}),t}function $v(i){const e={placed:{},theme:"day"};if(!i)return e;try{const t=JSON.parse(i);if(!t||typeof t!="object")return e;const n={};if(t.placed&&typeof t.placed=="object")for(const[s,a]of Object.entries(t.placed)){const r=Number(s),o=a,c=Number(o?.x),l=Number(o?.y);Number.isInteger(r)&&r>=0&&r<5&&Number.isFinite(c)&&Number.isFinite(l)&&(n[r]={x:Math.max(0,Math.min(100,c)),y:Math.max(0,Math.min(100,l))})}return{placed:n,theme:t.theme==="night"?"night":"day"}}catch{return e}}function Gv(i){return JSON.stringify({placed:i.placed,theme:i.theme==="night"?"night":"day"})}const qn=[{label:"Meadow Sunflower",svg:'<svg viewBox="0 0 24 24"><g fill="#ffb3d9"><ellipse cx="12" cy="5" rx="3" ry="4.4"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(120 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(180 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(240 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(300 12 12)"/></g><circle cx="12" cy="12" r="3.4" fill="#ffcf3f"/></svg>'},{label:"Honey Hexagon",svg:'<svg viewBox="0 0 24 24"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#f5b64d" stroke="#b97a1e" stroke-width="1.6"/><path d="M12 8c2.4 3 3.6 4.6 3.6 6.4a3.6 3.6 0 1 1-7.2 0C8.4 12.6 9.6 11 12 8z" fill="#ffe299"/></svg>'},{label:"Moon Crescent",svg:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="#ffe27a" stroke="#d9a83a" stroke-width="1.4"/></svg>'},{label:"Frost Snowflake",svg:'<svg viewBox="0 0 24 24" stroke="#7cc7e8" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18"/></svg>'},{label:"Dusk Flame",svg:'<svg viewBox="0 0 24 24"><path d="M12 2c1 4.5 5.5 7.5 5.5 12a5.5 5.5 0 1 1-11 0C6.5 9.5 11 6.5 12 2z" fill="#ff7a3a" stroke="#c24e12" stroke-width="1.4"/><path d="M12 12c.8 1.8 2 2.8 2 4.4a2 2 0 1 1-4 0c0-1.6 1.2-2.6 2-4.4z" fill="#ffd23f"/></svg>'}],pd=["⚡","🧲","🛡️","🪙","❄️","⭐"];function Hv(i){const e=document.querySelector("#club"),t=["7-Day Check-In","Online Rewards","Treasure Chests","Events","Daily Quests","Weekly Quests","Season Rewards","Achievements","Local Rankings","Garden Shop","Earn Coins & Gems","Account & Privacy"],n=[0,1,2,3,5,6,7,8,9,10,11,31,32],s=[34,35,37,33,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59,60,61,62,63,64,65,66,67],a=[33,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59,60,61,62,63,64,65,66,67];let r=-1,o=0,c=Date.now();const l=new Map;let d=0,f=0,p=0,h=0,v=-1,_=0,m="All",u=0,T=0,S=0,x=0,I="T",C="",L="",F=0,M="Touch",E=0,U=-1,G="",q="",ee="Race to 25";const ue=[[36.7,17.6],[27.3,33.2],[51.6,35.2],[17.1,45.6],[41.1,46.9],[24.7,61.2],[61,43.6],[48.3,63.2],[38.2,74.2],[76.7,37.1],[89,47.5],[67.2,71]],le=[[32,42],[52,34],[68,40],[24,66],[82,70]],xe=ve=>ct>=(ve+1)*4;function oe(){return Fv(g.claims.garden,Date.now())}function Ee(ve){g.claims.garden=kv(ve)}function Te(){const ve=$v(g.claims.decor);return g.claims.decor||qn.forEach((_e,be)=>{xe(be)&&(ve.placed[be]={x:le[be][0],y:le[be][1]})}),ve}function Ne(ve){g.claims.decor=Gv(ve)}function je(){if(r!==34||!document.querySelector("[data-bed-state]"))return;const ve=oe(),_e=Date.now();document.querySelectorAll("[data-bed-state]").forEach($e=>{const et=ve[Number($e.dataset.bedState)];$e.textContent=!et||et.t<0?"":li(et,_e)==="ready"?`${Ot[et.t].icon} Harvest!`:`${Ot[et.t].icon} ${Za(et,_e)}s`});const be=e.querySelector("#gardenReady");be&&(be.textContent=String(ve.filter($e=>li($e,_e)==="ready").length))}function st(){const ve=new Date,_e=ve.toDateString();g.onlineDay!==_e&&(g.onlineDay=_e,g.online=0,c=+ve);const be=Math.floor(g.online/10);if(document.hidden||(g.online+=Math.max(0,Math.min(2,(+ve-c)/1e3))),c=+ve,be!==Math.floor(g.online/10)&&g.save(),!e.open)return;(+ve>=o||r===1&&be!==Math.floor(g.online/10))&&at(),r===34&&je();const $e=e.querySelector("time");if($e?.dataset.online){$e.textContent=`${Math.floor(g.online/60)}:${String(Math.floor(g.online)%60).padStart(2,"0")}`;return}const et=e.querySelector("time"),N=Math.ceil((o-+ve)/1e3);et&&(et.textContent=[Math.floor(N/3600),Math.floor(N/60)%60,N%60].map(Ge=>String(Ge).padStart(2,"0")).join(":")+" until reset")}setInterval(st,1e3),document.addEventListener("visibilitychange",()=>{c=Date.now(),document.hidden?g.save():st()}),window.addEventListener("pagehide",()=>g.save());function at(ve=""){e.dataset.frame=String(r===-1?44:n.includes(r)||s.includes(r)?"redo":r===9?21:0),e.classList.toggle("benefits",r===-1),e.classList.toggle("redo",n.includes(r)||s.includes(r)),l.clear();const _e=new Date,be=_e.toDateString(),$e=ce=>new Date(_e.getFullYear(),_e.getMonth(),_e.getDate()+ce),et=r===6?1-_e.getDate():r===5?-(_e.getDay()+6)%7:0,N=$e(et).toDateString();o=+(r===6?new Date(_e.getFullYear(),_e.getMonth()+1,1):$e(r===5?et+7:1));let Ge=0;for(let ce=et;ce<=0;ce++)Ge+=g.days[$e(ce).toDateString()]||0;let Re="";if(r===-1){const ce=document.createElement("section");ce.className="benefitsPage",ce.setAttribute("aria-label","Garden Benefits");const Se=(ie,z,H,k,J,Q)=>{const j=document.createElement("button");j.type="button",j.setAttribute("aria-label",ie),j.dataset.page=String(z),j.style.cssText=`left:${H}%;top:${k}%;width:${J}%;height:${Q}%`,ce.append(j)};Se("Close",-2,93.6,.8,5.9,8.6);const Fe=[[15,10.3],[26.7,10.3],[39.9,9.9],[50.9,9.2],[63,9.5],[74,9.5]];[["7-Day Check-In",0],["Online Rewards",1],["Daily Quests",4],["Weekly Quests",5],["Local Rankings",8],["Garden Shop",9],["Treasure Chests",2],["Events",3],["Season Rewards",6],["Achievements",7],["Earn Coins & Gems",10],["Account & Privacy",11]].forEach(([ie,z],H)=>{const[k,J]=Fe[H%6];Se(ie,z,k,H<6?37.1:59.9,J,H<6?18.2:20.6)}),Se("Inbox",12,28.9,85.3,16.9,11.7),Se("Friend Garden",33,46.2,85.3,28.9,11.7);const w=(ie,z,H,k)=>{const J=document.createElement("button");J.type="button",J.className="hubPill",J.textContent=ie,J.setAttribute("aria-label",ie),J.dataset.page=String(z),J.style.cssText=`left:${H}%;top:84.6%;width:${k}%;height:6.2%`,ce.append(J)};w("🌱 My Garden",34,1.8,11.6),w("🎨 Decorate",35,14.2,11.6),w("✨ More",67,26.6,11.6);const y=(ie,z,H)=>{const k=document.createElement("span");k.className="walletNum",k.setAttribute("role","img"),k.setAttribute("aria-label",H),k.style.cssText=`left:${z}%;top:17.4%`,k.textContent=ie.toLocaleString("en-US"),ce.append(k)};y(g.coins,67.8,"coins"),y(g.gems,75.6,"gems");const $=document.createElement("div");$.className="gardenDeco",$.setAttribute("aria-hidden","true"),$.innerHTML=qn.map((ie,z)=>{const H=ct>=(z+1)*4;return`<span class="deco ${H?"":"locked"}" title="${ie.label} — ${H?"unlocked!":"clear chapter "+(z+1)+" "+gn[z].name+" to unlock"}">${ie.svg}</span>`}).join(""),ce.append($);const W=document.createElement("output");W.setAttribute("role","status"),W.textContent=ve,ce.append(W),e.replaceChildren(ce);return}if(a.includes(r)){const ce={33:"/missing/01-friend-garden.png",38:"/enrich/03-star-milestones.png",39:"/enrich/05-notification-center.png",40:"/enrich/06-wardrobe-expansion.png",41:"/enrich/07-collection-codex.png",42:"/enrich/08-settings-expanded.png",43:"/enrich/09-lucky-wheel.png",44:"/enrich/10-monthly-calendar.png",45:"/enrich/11-welcome-back.png",46:"/enrich/12-pet-companion.png",47:"/enrich/13-weekend-tournament.png",48:"/enrich/14-gift-code.png",49:"/enrich/15-chapter-story.png",50:"/enrich/16-onboarding.png",51:"/enrich/17-practice-field.png",52:"/enrich/18-local-versus-lobby.png",53:"/enrich/19-map-workshop.png",54:"/enrich/20-support-faq.png",55:"/enrich/21-changelog.png",56:"/enrich/22-event-calendar.png",57:"/enrich/23-share-card.png",59:"/missing/02-add-friends.png",60:"/missing/03-visit-friend-garden.png",61:"/missing/04-friend-profile.png",62:"/missing/05-chat.png",63:"/missing/06-online-rankings.png",64:"/missing/08-help-tutorial.png",65:"/missing/09-level-briefing.png",66:"/missing/10-third-party-login.png",67:"/garden-benefits.png"},Se={33:"Friend Garden",38:"Star Rewards",39:"Notifications",40:"Wardrobe",41:"Collection",42:"Settings",43:"Lucky Spin",44:"Monthly Check-In",45:"Welcome Back",46:"Pet Companion",47:"Weekend Cup",48:"Gift Code",49:"Chapter Story",50:"Getting Started",51:"Practice Field",52:"Local Versus",53:"Map Workshop",54:"Help & Support",55:"What's New",56:"Event Calendar",57:"Share Achievement",59:"Add Friends",60:"Visit Friend Garden",61:"Friend Profile",62:"Chats",63:"Online Rankings",64:"How to Play",65:"Level Briefing",66:"Link Account",67:"More in the Garden"},Fe=document.createElement("section");Fe.className="redoPage",Fe.setAttribute("aria-label",Se[r]??"Garden Benefits"),Fe.style.backgroundImage=`url(${ce[r]})`;const ke=(b,P,D,B,O)=>(b.style.cssText+=`left:${P/13.76}%;top:${D/7.68}%;width:${B/13.76}%;height:${O/7.68}%`,b),w=(b,P,D,B,O="")=>{const R=document.createElement("div");return R.className="redoPanel",R.innerHTML=O,ke(R,b,P,D,B),Fe.append(R),R},y=(b,P,D,B,O)=>{const R=document.createElement("div");return R.className="redoChip",R.innerHTML=O,ke(R,b,P,D,B),Fe.append(R),R},$=(b,P,D,B,O,R)=>{const Y=document.createElement("button");return Y.type="button",Y.className="redoBtn",Y.textContent=O,Y.setAttribute("aria-label",O),R&&(Y.dataset.act=R),ke(Y,b,P,D,B),Fe.append(Y),Y},W=(b=-1)=>{const P=$(22,16,118,46,"← Back");P.dataset.page=String(b)},ie=document.createElement("output");ie.setAttribute("role","status"),ie.textContent=ve,Fe.append(ie);const z=b=>b.toLocaleString("en-US"),H=(b,P)=>{try{return JSON.parse(g.claims[b]??"null")??P}catch{return P}},k=(b,P)=>{g.claims[b]=JSON.stringify(P)},J=b=>g.claims[b]==="1",Q=(b,P=0,D=0,B=0)=>J(b)?!1:(g.claims[b]="1",g.coins+=P,g.earned+=P,g.gems+=D,g.seeds+=B,!0),j=()=>xt.reduce((b,P,D)=>b+(Rn(D)||0),0),Z="background:linear-gradient(#ffec84,#ffb52e)",pe=[{name:"Flora",level:12,title:"Sprout Master",online:!0,score:52e3,wins:142,likes:128},{name:"Pip",level:9,title:"Bloom Herald",online:!0,score:34e3,wins:88,likes:64},{name:"Natina",level:11,title:"Bloom Herald",online:!1,score:41e3,wins:121,likes:97}],de=()=>{const b=H("friends",null);return Array.isArray(b)?b:(k("friends",pe),[...pe])},me=b=>de().find(P=>P.name===b)??pe[0],Ue=b=>{const P=de(),D=P.findIndex(B=>B.name===b.name);D>=0?P[D]=b:P.push(b),k("friends",P)};if(r===38){W();const b=j(),P=[{at:10,label:"200 Coins",coins:200,gems:0,seeds:0},{at:20,label:"10 Gems",coins:0,gems:10,seeds:0},{at:30,label:"Skin Voucher (unlocks a free skin)",coins:0,gems:0,seeds:0},{at:40,label:"500 Coins",coins:500,gems:0,seeds:0},{at:50,label:"30 Gems",coins:0,gems:30,seeds:0},{at:60,label:"Golden Frame + 100 Coins",coins:100,gems:0,seeds:0}];y(588,104,200,88,`<span>⭐ Stars</span><b style="font-size:2cqw">${b} / 60</b>`);const D=P.find(B=>b<B.at);w(170,205,1036,480,'<b style="font-size:1.8cqw">Star Rewards</b><p>Stars come from clearing Bloom Trail levels (up to 3 each). Reach a milestone to claim it.</p>'+P.map((B,O)=>{const R=J("milestone"+B.at),Y=b>=B.at;return`<div class="p1Row"><span class="grow"><b>${B.at} ★</b> · ${B.label}</span><span>${R?"✓ Claimed":Y?`<button type="button" data-act="mile${O}">Claim</button>`:`🔒 ${b}/${B.at}`}</span></div>`}).join("")+`<p>${b>=60?"All milestones claimed — legendary gardener! 🌟":`Next reward at ${D.at} stars (${D.label}).`}</p>`),P.forEach((B,O)=>l.set("mile"+O,()=>{if(j()<B.at)return`You need ${B.at} stars for this reward.`;if(!Q("milestone"+B.at,B.coins,B.gems,B.seeds))return"Already claimed.";if(B.at===30){const R=nt.findIndex((Y,he)=>!g.owned.includes(he));return R>=0?(g.owned.push(R),`${nt[R]} unlocked with your Skin Voucher! 🎨`):(g.coins+=200,g.earned+=200,"Skin Voucher redeemed: +200 coins (all skins owned).")}return B.at===60?(g.claims.goldenFrame="1","Golden Frame unlocked in the Wardrobe! +100 coins 🖼️"):`Claimed: ${B.label} 🎁`}))}else if(r===39){W();const b=or.find(R=>ea().has(R.id))?.name??"Clear your first level",P=[{id:"lvl",cat:"Rewards",title:"Level Up!",text:`You reached Lv.${g.level}`,when:"now"},{id:"ach",cat:"Achievements",title:"Achievement unlocked",text:b,when:"4h ago"},{id:"season",cat:"Rewards",title:"Season Rewards",text:"Tier rewards are ready to claim in Season Rewards",when:"1d ago"},{id:"daily",cat:"System",title:"Daily Gift",text:g.claims.inbox===be?"Claimed today ✓":"100 coins + 3 seeds waiting in your Inbox",when:"1d ago"},{id:"weekend",cat:"System",title:"Weekend Double Coins",text:"Double coins every Saturday and Sunday",when:"2d ago"}],D=new Set((g.claims.notifRead||"").split(",").filter(Boolean)),B=P.filter(R=>!D.has(R.id)).length;["All","Rewards","Achievements","System"].forEach((R,Y)=>{const he=$(96+Y*215,120,195,48,`${R} (${R==="All"?P.length:P.filter(te=>te.cat===R).length})`,"nf"+Y);m===R&&he.classList.add("gold"),l.set("nf"+Y,()=>(m=R,`Showing ${R} notifications.`))}),y(1e3,112,230,64,`<span>🔔 Unread</span><b style="font-size:1.8cqw">${B}</b>`);const O=P.filter(R=>m==="All"||R.cat===m);w(96,186,1184,440,O.length?O.map(R=>`<div class="p1Row"><span class="grow"><b>${D.has(R.id)?"":"● "}${R.title}</b><br><small>${R.text}</small></span><span><small>${R.when}</small> ${D.has(R.id)?"":`<button type="button" data-act="nr_${R.id}">Read</button>`}</span></div>`).join(""):"<p>No notifications here yet. Play a match to earn some! 🐍</p>"),$(1040,650,240,50,"Mark all read","nrAll"),P.forEach(R=>l.set("nr_"+R.id,()=>{const Y=new Set((g.claims.notifRead||"").split(",").filter(Boolean));return Y.add(R.id),g.claims.notifRead=[...Y].join(","),`Marked “${R.title}” as read.`})),l.set("nrAll",()=>(g.claims.notifRead=P.map(R=>R.id).join(","),"All notifications marked as read ✓"))}else if(r===40){W();const b=H("wardrobe",{trail:"Sparkles",hat:"Leaf Hat",frame:"Wooden Frame",color:0}),P=j(),D=[{key:"trail",label:"Trail Effects",items:[{name:"Sparkles",locked:!1},{name:"Rainbow",locked:!1},{name:"Leaves",locked:!1},{name:"Stars",locked:P<30,need:"Earn 30 ★"}]},{key:"hat",label:"Hats & Accessories",items:[{name:"Leaf Hat",locked:!1},{name:"Flower",locked:!1},{name:"Crown",locked:ct<8,need:"Clear Chapter 2"},{name:"Bow",locked:!1}]},{key:"frame",label:"Avatar Frames",items:[{name:"Wooden Frame",locked:!1},{name:"Golden Frame",locked:g.claims.goldenFrame!=="1",need:"60 ★ milestone"},{name:"Flower Frame",locked:!1},{name:"Mythic Frame",locked:ct<20,need:"Clear all chapters"}]}],B=["#389ffd","#fe609f","#ff8739","#20dfab","#ffbc14","#9948fc"];w(60,105,520,560,`<div style="text-align:center;font-size:7cqw;line-height:1.2">🐍</div>
          <p style="text-align:center">Trail: <b>${b.trail}</b> · Hat: <b>${b.hat}</b><br>Frame: <b>${b.frame}</b></p>
          <p style="text-align:center">${B.map((O,R)=>`<button type="button" data-act="wcol${R}" aria-label="Colour ${R+1}" style="background:${O};${b.color===R?"outline:.3cqw solid #5d3410":""}">&nbsp;</button>`).join("")}</p>
          <p><small>Your snake: ${nt[g.skin]} · ${b.frame} · ${b.trail} trail · ${b.hat}. Cosmetics preview — your equipped skin stays ${nt[g.skin]}.</small></p>`),w(610,105,705,560,D.map(O=>`<p><b>${O.label}</b></p>`+O.items.map((R,Y)=>{const he=b[O.key]===R.name;return`<div class="p1Row"><span class="grow">${R.name}</span><span>${R.locked?`🔒 ${R.need}`:he?"<b>Equipped ✓</b>":`<button type="button" data-act="ward_${O.key}_${Y}">Equip</button>`}</span></div>`}).join("")).join("")),D.forEach(O=>O.items.forEach((R,Y)=>l.set(`ward_${O.key}_${Y}`,()=>{if(R.locked)return`${R.name} is locked — ${R.need}.`;const he=H("wardrobe",{trail:"Sparkles",hat:"Leaf Hat",frame:"Wooden Frame",color:0});return he[O.key]=R.name,k("wardrobe",he),`${R.name} equipped! ✨`}))),B.forEach((O,R)=>l.set("wcol"+R,()=>{const Y=H("wardrobe",{trail:"Sparkles",hat:"Leaf Hat",frame:"Wooden Frame",color:0});return Y.color=R,k("wardrobe",Y),`Wardrobe colour ${R+1} selected 🎨`}))}else if(r===41){W();const P=ea().size,D=[0,3,6,9,12,15];[`Skins ${g.owned.length}/8`,"Titles",`Achievements ${P}/21`,"Garden Decor"].forEach((he,te)=>{const re=$(120+te*290,104,270,52,he,"coll"+te);u===te&&re.classList.add("gold"),l.set("coll"+te,()=>(u=te,`Collection: ${he}.`))});let O="";u===0?(O=nt.map((he,te)=>`<div class="p1Row"><span class="grow">${g.owned.includes(te)?"🐍":"🔒"} <b>${he}</b></span><span>${g.skin===te?"<b>Equipped ✓</b>":g.owned.includes(te)?`<button type="button" data-act="eq${te}">Equip</button>`:`${["",300,500,500,100,200,300,800][te]} ${[4,5,6].includes(te)?"gems":"coins"} in Skin Shop`}</span></div>`).join(""),nt.forEach((he,te)=>l.set("eq"+te,()=>(g.equip(te),`${nt[te]} equipped! 🐍`)))):u===1?(O=En.map((he,te)=>`<div class="p1Row"><span class="grow">🏅 <b>${he}</b></span><span>${g.title===te?"<b>Equipped ✓</b>":P>=D[te]?`<button type="button" data-act="eqt${te}">Equip</button>`:`🔒 ${P}/${D[te]} achievements`}</span></div>`).join(""),En.forEach((he,te)=>l.set("eqt"+te,()=>P<D[te]?`Unlock ${D[te]} achievements to earn this title.`:(g.title=te,`Title set to ${En[te]} 🏅`)))):u===2?O=kr()+'<p><button type="button" data-page="7">Open full Achievements page</button></p>':O=qn.map((he,te)=>{const re=ct>=(te+1)*4;return`<div class="p1Row"><span class="grow">${he.svg.replace("<svg",'<svg width="34" height="34"')} <b>${he.label}</b></span><span>${re?"✓ Decorated":`🔒 Clear Chapter ${te+1}: ${gn[te].name}`}</span></div>`}).join("")+'<p><button type="button" data-page="35">Open Decorate Editor</button></p>';const R=[g.owned.length/8,Math.min(1,P/15),P/21,ct/20],Y=Math.round(R.reduce((he,te)=>he+te,0)/4*100);y(1120,104,200,64,`<span>🏆 ${Y}%</span><b>Complete</b>`),w(120,180,1136,500,O)}else if(r===42){W();const b=(re,De)=>{try{return localStorage.getItem("bloom:"+re)??De}catch{return De}},P=(re,De)=>{try{localStorage.setItem("bloom:"+re,De)}catch{}},D=b("sound","on")!=="off",B=b("music","on")!=="off",O=b("buzz","off")==="on",R=H("prefs2",{ctrl:"Joystick",lang:"English",cb:!1,rm:!1,lt:!1}),Y=()=>k("prefs2",R),he=(re,De,Ae)=>`<div class="tglRow"><span>${re}</span><button type="button" class="tgl ${De?"on":""}" data-act="${Ae}" aria-pressed="${De}" aria-label="${re} toggle"><i></i></button></div>`;w(70,110,590,280,'<b style="font-size:1.6cqw">Sound & Controls</b>'+he("Music",B,"s2Music")+he("Sound Effects",D,"s2Sound")+he("Vibration",O,"s2Buzz")+`<div class="p1Row"><span class="grow">Steer with</span><span><button type="button" data-act="s2CtrlJ" ${R.ctrl==="Joystick"?`style="${Z}"`:""}>Joystick</button><button type="button" data-act="s2CtrlS" ${R.ctrl==="Swipe"?`style="${Z}"`:""}>Swipe</button></span></div>`),w(700,110,605,280,`<b style="font-size:1.6cqw">Language & Display</b>
          <div class="p1Row"><span class="grow">Language</span><span>${["English","Japanese","Simplified Chinese"].map((re,De)=>`<button type="button" data-act="s2Lang${De}" ${R.lang===re?`style="${Z}"`:""}>${re==="Simplified Chinese"?"中文":re==="Japanese"?"日本語":re}</button>`).join("")}</span></div>
          <div class="p1Row"><span class="grow">Graphics Quality</span><span>${["Low","Medium","High"].map((re,De)=>`<button type="button" data-act="s2Art${De}" ${b("art","Medium")===re?`style="${Z}"`:""}>${re}</button>`).join("")}</span></div>
          <p><small>Language label is saved; interface text stays English in this build. Graphics apply on restart.</small></p>`),w(70,410,590,260,'<b style="font-size:1.6cqw">Accessibility</b>'+he("Colorblind Helpers",R.cb,"s2cb")+he("Reduce Motion",R.rm,"s2rm")+he("Large Text",R.lt,"s2lt")),w(700,410,605,260,`<b style="font-size:1.6cqw">Account & Data</b>
          <label for="pwNew">Set a local password</label><input id="pwNew" type="password" maxlength="40" placeholder="4+ characters">
          <p><button type="button" data-act="s2pw">Save Password</button> <button type="button" data-act="s2export">Export Save</button></p>
          <p><button type="button" data-act="s2reset" style="background:linear-gradient(#ffb52e,#f08a1d)">Reset Progress</button> <button type="button" data-act="s2delete" style="background:linear-gradient(#ff9d9d,#e85d5d)">Delete Account</button></p>
          <p><small>Everything lives in this browser. Export downloads your save as JSON.</small></p>`),l.set("s2Sound",()=>{const re=b("sound","on")!=="off";return P("sound",re?"off":"on"),Co(!re),`Sound effects ${re?"off":"on"}.`}),l.set("s2Music",()=>{const re=b("music","on")!=="off";return P("music",re?"off":"on"),Ao(!re),`Music ${re?"off":"on"}.`}),l.set("s2Buzz",()=>{const re=b("buzz","off")==="on";return P("buzz",re?"off":"on"),re||navigator.vibrate?.(40),`Vibration ${re?"off":"on"}.`}),l.set("s2CtrlJ",()=>(R.ctrl="Joystick",Y(),"Steering: Joystick (on-screen stick).")),l.set("s2CtrlS",()=>(R.ctrl="Swipe",Y(),"Steering: Swipe (drag to steer).")),["English","Japanese","Simplified Chinese"].forEach((re,De)=>l.set("s2Lang"+De,()=>(R.lang=re,Y(),`Language set to ${re} (interface text stays English in this build).`))),["Low","Medium","High"].forEach((re,De)=>l.set("s2Art"+De,()=>(P("art",re),`Graphics: ${re} — applies after restart.`))),l.set("s2cb",()=>(R.cb=!R.cb,Y(),`Colorblind Helpers ${R.cb?"on":"off"}.`)),l.set("s2rm",()=>(R.rm=!R.rm,Y(),`Reduce Motion ${R.rm?"on":"off"}.`)),l.set("s2lt",()=>(R.lt=!R.lt,Y(),e.classList.toggle("largeText",R.lt),`Large Text ${R.lt?"on":"off"}.`)),l.set("s2pw",()=>{const re=e.querySelector("#pwNew")?.value??"";if(re.length<4)return"Password needs at least 4 characters.";let De=5381;for(const Ae of re)De=(De<<5)+De+Ae.charCodeAt(0)>>>0;return g.claims.pw=String(De),"Local password saved ✓ (this browser only)"}),l.set("s2export",()=>{const re=(()=>{try{return localStorage.getItem("bloom:player3")??"{}"}catch{return"{}"}})(),De=document.createElement("a");return De.href=URL.createObjectURL(new Blob([re],{type:"application/json"})),De.download="snake-bloom-save.json",De.click(),setTimeout(()=>URL.revokeObjectURL(De.href),2e3),"Save exported as snake-bloom-save.json ⬇"});const te=re=>(sr({title:re,message:"This permanently deletes your local Snake Bloom progress in this browser. Continue?",confirmLabel:"Delete everything"}).then(De=>{if(De){try{localStorage.removeItem("bloom:player3"),localStorage.removeItem("bloom:player3:backup")}catch{}location.reload()}}),"Confirm above to continue.");l.set("s2reset",()=>te("Reset Progress")),l.set("s2delete",()=>te("Delete Account"))}else if(r===43){W();const b=[{label:"50 Coins",coins:50,gems:0,seeds:0,w:28},{label:"5 Gems",coins:0,gems:5,seeds:0,w:12},{label:"100 Coins",coins:100,gems:0,seeds:0,w:20},{label:"2 Seeds",coins:0,gems:0,seeds:2,w:14},{label:"200 Coins",coins:200,gems:0,seeds:0,w:10},{label:"Mystery Chest",coins:150,gems:3,seeds:3,w:6},{label:"10 Gems",coins:0,gems:10,seeds:0,w:5},{label:"15 Coins",coins:15,gems:0,seeds:0,w:3},{label:"Jackpot 1000 Coins",coins:1e3,gems:0,seeds:0,w:2}];g.claims.wheelTickets===void 0&&(g.claims.wheelTickets="2");const P=g.claims.wheelDate!==be,D=Number(g.claims.wheelTickets||0);y(1050,90,260,70,`<span>🎟 Spin Tickets</span><b style="font-size:1.9cqw">${D}</b>`),w(120,130,560,540,`<div class="wheelDisc"><span>${g.claims.wheelLast?`🎁<br>${g.claims.wheelLast}`:"🍀<br>SPIN!"}</span></div>
          <p style="text-align:center">${P?"Free spin ready today!":D>0?`${D} ticket${D>1?"s":""} available`:"Extra spin: 20 💎"}</p>`),w(720,130,540,540,`<b style="font-size:1.7cqw">Today's Prizes</b>`+b.map(B=>`<div class="p1Row"><span class="grow">🎁 ${B.label}</span><span><small>${B.w}%</small></span></div>`).join("")),$(760,600,460,62,P?"🎡 Free Spin":D>0?"🎡 Spin (1 ticket)":"🎡 Extra Spin · 20 💎","spin"),l.set("spin",()=>{if(g.claims.wheelDate!==be)g.claims.wheelDate=be,g.claims.wheelTickets=String(Math.min(9,Number(g.claims.wheelTickets||0)+1));else if(Number(g.claims.wheelTickets||0)>0)g.claims.wheelTickets=String(Number(g.claims.wheelTickets)-1);else if(g.gems>=20)g.gems-=20;else return"Extra spins cost 20 gems — earn gems by playing!";let B=Math.random()*100,O=b[0];for(const R of b){if(B<R.w){O=R;break}B-=R.w}return g.coins+=O.coins,g.earned+=O.coins,g.gems+=O.gems,g.seeds+=O.seeds,g.claims.wheelLast=O.label,`The wheel landed on ${O.label}! 🎡`})}else if(r===44){W();const b=_e.getFullYear(),P=_e.getMonth(),D=new Date(b,P+1,0).getDate(),B=new Date(b,P,1).getDay(),O=Ae=>`${b}-${P+1}-${Ae}`;let R=H("calDays",[]);g.claims.sign===be&&!R.includes(O(_e.getDate()))&&(R=[...R,O(_e.getDate())]);const Y=O(_e.getDate()),he=R.includes(Y),te=Ae=>Ae===D?"Golden Frame + 30 Gems":Ae%7===0?"5 Gems":Ae%5===0?"150 Coins":"100 Coins + 3 Seeds",re=["January","February","March","April","May","June","July","August","September","October","November","December"];y(560,92,260,64,`<span>${re[P]} Check-In</span><b>${R.filter(Ae=>Ae.startsWith(`${b}-${P+1}-`)).length} days</b>`);const De=[];for(let Ae=0;Ae<B;Ae++)De.push("<div></div>");for(let Ae=1;Ae<=D;Ae++){const tt=O(Ae),Et=R.includes(tt),dn=tt===Y,qi=Et?"✓":Ae===D?"🖼️":Ae%7===0?"💎":Ae%5===0?"🪙":"🌱";De.push(`<div class="dayCard ${Et?"done":""} ${dn?"now":""}"><b>${Ae}</b><span>${qi}</span><em>${Et?"Claimed":dn?"Today":te(Ae)}</em></div>`)}w(80,170,820,520,`<div class="dayGrid">${De.join("")}</div>`),w(930,170,360,520,`<b style="font-size:1.6cqw">Daily Rewards</b>
          <p>Today (${_e.getDate()} ${re[P]}):<br><b>${he?"Claimed ✓":te(_e.getDate())}</b></p>
          <p><button type="button" data-act="calClaim" ${he?"disabled":""}>${he?"Claimed Today":"Claim Today’s Reward"}</button></p>
          <p><button type="button" data-act="calRepair">Repair Missed Day · 30 💎</button></p>
          <p><small>Month-end prize (day ${D}): Golden Frame in the Wardrobe. Repair fixes yesterday if you missed it.</small></p>`),l.set("calClaim",()=>{const Ae=H("calDays",[]);if(Ae.includes(Y))return"Already claimed today — come back tomorrow! 🌤️";Ae.push(Y),k("calDays",Ae);const tt=_e.getDate();return tt===D?(g.claims.goldenFrame="1",g.gems+=30,"Month-end prize! Golden Frame + 30 gems 🖼️💎"):tt%7===0?(g.gems+=5,"Claimed: 5 gems 💎"):tt%5===0?(g.coins+=150,g.earned+=150,"Claimed: 150 coins 🪙"):(g.coins+=100,g.earned+=100,g.seeds+=3,"Claimed: 100 coins + 3 seeds 🌱")}),l.set("calRepair",()=>{const Ae=(()=>{const Et=new Date(b,P,_e.getDate()-1);return`${Et.getFullYear()}-${Et.getMonth()+1}-${Et.getDate()}`})(),tt=H("calDays",[]);return tt.includes(Ae)?"Yesterday is already claimed — nothing to repair.":g.claims.calRepair===be?"Repair already used today.":g.gems<30?"Repair costs 30 gems — you have "+g.gems+".":(g.gems-=30,tt.push(Ae),k("calDays",tt),g.claims.calRepair=be,"Yesterday repaired for 30 gems 🔧")})}else if(r===45){W();const b=g.claims.openDate||"";if(b!==be){const tt=b?Math.round((+new Date(be)-+new Date(b))/864e5):0;g.claims.absenceId=b||be,g.claims.absenceDays=String(Math.max(0,tt)),g.claims.openDate=be,g.save()}const P=Number(g.claims.absenceDays||0),D=g.claims.absenceId||be,B=Math.min(300,100*P),O=Math.min(9,3*P),R=oe().filter(tt=>li(tt,Date.now())==="ready").length,Y=Math.max(0,R*5),he=P>=2,te=(tt,Et,dn,qi,ga)=>`<div class="p1Row"><span class="grow"><b>${Et}</b><br><small>${dn}</small></span><span>${J(tt)?"✓ Claimed":`<button type="button" data-act="${qi}" ${ga?"disabled":""}>Claim</button>`}</span></div>`;w(210,140,880,470,`<b style="font-size:1.9cqw;text-align:center;display:block">Welcome Back! ${P>0?`· away ${P} day${P===1?"":"s"}`:""}</b>
          <p style="text-align:center">${he?"While you were away, the garden kept growing:":"Welcome-back gifts appear after 2+ days away. This page previews what you would receive."}</p>`+te(`wb:${D}:gifts`,`Daily Gifts ×${Math.min(3,P)}`,`${B} coins + ${O} seeds`,"wbGifts",!he||B===0)+te(`wb:${D}:garden`,"Garden crops ready",R?`${R} crop${R>1?"s":""} ready — worth ${Y} bonus seeds`:"No crops ready right now (plant in My Garden!)","wbGarden",!he||R===0)+te(`wb:${D}:streak`,"Streak kept safe","Your check-in streak is preserved — repair available","wbStreak",!he)+`<p style="text-align:center"><button type="button" data-act="wbAll" ${he?"":"disabled"} style="font-size:1.4cqw;padding:.6cqw 2cqw">Claim All · ${B} Coins</button></p>`);const re=()=>Q(`wb:${D}:gifts`,B,0,O),De=()=>Q(`wb:${D}:garden`,0,0,Y),Ae=()=>{if(!Q(`wb:${D}:streak`))return!1;const tt=new Date(_e.getFullYear(),_e.getMonth(),_e.getDate()-1).toDateString();return g.claims.sign&&g.claims.sign!==be&&g.claims.sign!==tt&&(g.claims.sign=tt),!0};l.set("wbGifts",()=>re()?`Daily gifts claimed: +${B} coins, +${O} seeds 🎁`:"Already claimed."),l.set("wbGarden",()=>De()?`Garden bonus claimed: +${Y} seeds 🌸`:"Already claimed."),l.set("wbStreak",()=>Ae()?"Streak repaired — your next check-in continues it 🔥":"Already claimed."),l.set("wbAll",()=>{const tt=re(),Et=De(),dn=Ae();return tt||Et||dn?"Welcome-back gifts claimed! 🎉":"Everything already claimed."})}else if(r===46){W();const b={name:"Pip",full:70,happy:85,energy:55,level:4,xp:0,last:Date.now()},P=te=>Math.max(0,Math.min(100,Math.round(te))),D=()=>{const te=H("pet",b),re=Math.max(0,(Date.now()-(te.last||Date.now()))/36e5);return{...te,full:P(te.full-re*4),happy:P(te.happy-re*2),energy:P(te.energy-re*3)}},B=D(),O=te=>{te.last=Date.now(),k("pet",te)},R=(te,re)=>{te.xp+=re;let De=!1;for(;te.xp>=te.level*30;)te.xp-=te.level*30,te.level++,De=!0;return De},Y=(te,re,De)=>`<div class="p1Row"><span class="grow">${De} ${te}</span><span style="min-width:14cqw;text-align:right"><progress value="${re}" max="100" style="width:11cqw"></progress> ${re}%</span></div>`;w(80,120,580,340,`<div style="text-align:center;font-size:5.5cqw">🐾</div><p style="text-align:center"><b style="font-size:1.9cqw">${B.name}</b> · Lv.${B.level}<br><small>XP ${B.xp}/${B.level*30} to next level</small></p>
          <p style="text-align:center"><label for="petName" style="font-size:1.1cqw">Name</label> <input id="petName" maxlength="16" style="width:14cqw" value="${B.name.replace(/"/g,"&quot;")}"> <button type="button" data-act="petRename">Rename</button></p>`),w(700,120,590,340,Y("Fullness",B.full,"🍎")+Y("Happiness",B.happy,"💖")+Y("Energy",B.energy,"⚡")+"<p><small>Sparkle Finder Lv.2 equipped · Guard Shield at Lv.6. Stats slowly decay while you are away — take care of Pip!</small></p>");const he=(te,re,De)=>{const Ae=$(te,510,285,110,re,De);Ae.style.fontSize="1.5cqw"};he(140,`🍎 Feed Apple
· 3 seeds`,"petFeed"),he(450,`🏀 Play
· free`,"petPlay"),he(760,`🪮 Brush
· free`,"petBrush"),he(1070,"💤 Nap","petNap"),l.set("petFeed",()=>{if(g.seeds<3)return"Pip wants an apple (3 seeds) — plant crops in My Garden!";g.seeds-=3;const te=D();te.full=P(te.full+25),te.happy=P(te.happy+5);const re=R(te,10);return O(te),`Pip munched the apple! Fullness ${te.full}%${re?" · Level up! Lv."+te.level+" 🎉":""}`}),l.set("petPlay",()=>{const te=D();te.happy=P(te.happy+20),te.energy=P(te.energy-15);const re=R(te,8);return O(te),`Playtime! Happiness ${te.happy}%${re?" · Level up! Lv."+te.level+" 🎉":""}`}),l.set("petBrush",()=>{const te=D();te.happy=P(te.happy+10);const re=R(te,5);return O(te),`Pip is sparkling clean ✨ Happiness ${te.happy}%${re?" · Level up! Lv."+te.level+" 🎉":""}`}),l.set("petNap",()=>{const te=D();return te.energy=P(te.energy+40),te.full=P(te.full-5),O(te),`Pip napped and recharged ⚡ Energy ${te.energy}%`}),l.set("petRename",()=>{const te=e.querySelector("#petName")?.value.trim().slice(0,16);if(!te)return"Type a name first.";const re=D();return re.name=te,O(re),`Pip is now called ${te}! 🐾`})}else if(r===47){W();const b=!!g.claims.tournJoinTs,P=Number(g.claims.tournJoinTs||0),D=b?g.history.filter(Ae=>Ae.at>=P).reduce((Ae,tt)=>Ae+tt.score,0):0,B=_e.getDay(),O=B===0||B===6,R=(7-B)%7,Y=`${_e.getFullYear()}-W${Math.floor(_e.getTime()/864e5/7)}`,he=[{key:"champ",label:"Champion Crown Frame + 1000 coins",need:4e3,coins:1e3,gems:0},{key:"second",label:"2nd Place · 500 coins",need:2500,coins:500,gems:0},{key:"third",label:"3rd Place · 30 gems",need:1200,coins:0,gems:30}],re=[...[{name:"Sanana",score:D+2600},{name:"Nammei",score:D+1700},{name:"Gamilian",score:D+900},{name:"Megnic",score:Math.max(300,D-700)}],{name:`You (${g.name})`,score:D}].sort((Ae,tt)=>tt.score-Ae.score),De=re.findIndex(Ae=>Ae.name.startsWith("You"));y(520,92,340,60,`<span>🏆 Weekend Cup · ${O?"LIVE":`starts in ${R||7}d`}</span>`),w(80,170,620,400,'<b style="font-size:1.7cqw">Prizes</b>'+he.map((Ae,tt)=>{const Et=J(`tourn:${Y}:${Ae.key}`),dn=D>=Ae.need;return`<div class="p1Row"><span class="grow"><b>${Ae.label}</b><br><small>needs ${z(Ae.need)} pts</small></span><span>${Et?"✓ Claimed":dn?`<button type="button" data-act="tourn${tt}">Claim</button>`:`🔒 ${z(D)}`}</span></div>`}).join("")+`<p>Your score: <b>${z(D)}</b> · Rank ${b?"#"+(De+1):"—"}</p>
             <p><small>Score points in any match after joining. Rivals are simulated in this local version.</small></p>`),w(730,170,560,400,'<b style="font-size:1.7cqw">Leaderboard</b>'+re.map((Ae,tt)=>`<div class="p1Row"><span class="grow">#${tt+1} ${Ae.name.startsWith("You")?"<b>"+Ae.name+"</b>":Ae.name}</span><span>${z(Ae.score)} pts</span></div>`).join("")),$(470,600,440,64,b?"✓ Joined — Play Matches!":"🏆 Join Tournament","tournJoin"),l.set("tournJoin",()=>g.claims.tournJoinTs?"Already joined — play matches to climb the board!":(g.claims.tournJoinTs=String(Date.now()),"You joined the Weekend Cup! Every match now scores points 🏆")),he.forEach((Ae,tt)=>l.set("tourn"+tt,()=>D<Ae.need?`You need ${z(Ae.need)} points for ${Ae.label}.`:Q(`tourn:${Y}:${Ae.key}`,Ae.coins,Ae.gems)?`Weekend Cup prize claimed: ${Ae.label}! 🎉`:"Prize already claimed this week."))}else if(r===48){W();const b={BLOOM2026:{label:"500 Coins",coins:500,gems:0,seeds:0},SPRINGGIFT:{label:"10 Gems",coins:0,gems:10,seeds:0},WELCOME7:{label:"100 Coins + 7 Seeds",coins:100,gems:0,seeds:7},STARFRUIT:{label:"12 Seeds + 3 Gems",coins:0,gems:3,seeds:12}},P=Object.keys(b).filter(D=>J("code:"+D));w(120,150,700,460,`<b style="font-size:1.9cqw">Redeem Code</b>
          <label for="giftInput">Enter code — e.g. BLOOM2026</label>
          <input id="giftInput" maxlength="24" placeholder="BLOOM2026" autocomplete="off">
          <p><button type="button" data-act="redeemCode" style="font-size:1.5cqw;padding:.6cqw 2.2cqw">REDEEM</button></p>
          <p><small>✓ Codes are case-insensitive. Try BLOOM2026!</small></p>
          <p><b>Possible Rewards</b><br>🪙 500 Coins · 💎 10 Gems · 🌱 Seeds · 🎁 Mystery Chest</p>`),w(850,150,400,460,'<b style="font-size:1.7cqw">Redeemed</b>'+(P.length?P.map(D=>`<div class="p1Row"><span class="grow">✓ <b>${D}</b></span><span><small>${b[D].label}</small></span></div>`).join(""):"<p>No codes redeemed yet.</p>")+"<p><small>Find codes in Events, the Event Calendar and tournament prizes.</small></p>"),l.set("redeemCode",()=>{const D=(e.querySelector("#giftInput")?.value??"").trim().toUpperCase();if(!D)return"Enter a code first.";const B=b[D];return B?Q("code:"+D,B.coins,B.gems,B.seeds)?`Code redeemed: ${B.label}! 🎁`:`Code ${D} was already redeemed.`:`“${D}” is not a valid code.`})}else if(r===49){W();const b=[{title:"The First Sprout",text:"Long ago the first sprout pushed through the meadow soil, and every snake in the grove promised to guard its patch of light. Tend the field well — the meadow remembers gentle gardeners.",reward:"Meadow Sunflower"},{title:"The Honey Truce",text:"When the bees and the snakes nearly came to blows over the blossom lanes, old Queen Buzella offered a truce: honey for every third passage. The grove has smelled sweet ever since.",reward:"Honey Hexagon"},{title:"The Night the Stars Fell",text:"One moonlit night the stars slipped from the sky and lodged in the orchard branches. The moon gardener lit the portals between trees so lost starlight could find its way home.",reward:"Moon Crescent"},{title:"The Thawing of Aurora Cave",text:"Beneath the ice, a warm spring slept for a hundred winters. When the first frost snake skated across, the ice sang — and the cave woke humming with colour.",reward:"Frost Snowflake"},{title:"The Last Sunset Blooms",text:"At the edge of Dusk Grove the final flowers open only for those who finish the trail. Their flame petals light the way home for every little snake who ever got lost.",reward:"Dusk Flame"}];T=Math.max(0,Math.min(4,T));const P=b[T],D=ct>=(T+1)*4;w(120,130,1130,380,`<b style="font-size:1.9cqw">Chapter ${T+1} · ${gn[T].name} — ${P.title}</b>
          <p style="font-size:1.45cqw;line-height:1.6">${P.text}</p>
          <p>${D?`🌼 Chapter reward unlocked: <b>${P.reward}</b> — place it with <button type="button" data-page="35">Decorate</button>`:`🔒 Clear all 4 levels to earn the <b>${P.reward}</b> decoration.`}</p>`),w(120,530,1130,130,`<span><button type="button" data-act="storyPrev" ${T===0?"disabled":""}>◀ Prev</button></span> `+[0,1,2,3].map(B=>`<button type="button" data-act="storyLv${B}" style="${T===Math.floor(S/4)?Z:""}">Level ${T*4+B+1}${Rn(T*4+B)?" ★".repeat(Rn(T*4+B)):""}</button>`).join(" ")+` <button type="button" data-act="storyNext" ${T===4?"disabled":""}>Next ▶</button>`),l.set("storyPrev",()=>(T=Math.max(0,T-1),`Chapter ${T+1}: ${gn[T].name}`)),l.set("storyNext",()=>(T=Math.min(4,T+1),`Chapter ${T+1}: ${gn[T].name}`)),[0,1,2,3].forEach(B=>l.set("storyLv"+B,()=>(S=T*4+B,ge(65),`Level ${S+1} briefing 🍎`)))}else if(r===50){W();const b=[0,1,2].map(D=>`<span style="font-size:2cqw">${D===x?"●":"○"}</span>`).join(" ");let P="";x===0?(P='<b style="font-size:1.8cqw">1 · Choose your snake</b><p>Pick a skin you own (more unlock in the Skin Shop). Tap to equip:</p>'+nt.map((D,B)=>`<div class="p1Row"><span class="grow">🐍 <b>${D}</b></span><span>${g.skin===B?"<b>Equipped ✓</b>":g.owned.includes(B)?`<button type="button" data-act="obSkin${B}">Choose</button>`:"🔒 Skin Shop"}</span></div>`).join(""),nt.forEach((D,B)=>l.set("obSkin"+B,()=>g.owned.includes(B)?(g.equip(B),`${nt[B]} chosen! 🐍`):"That skin is locked — visit the Skin Shop."))):x===1?(P=`<b style="font-size:1.8cqw">2 · Learn to steer</b><p>Steer with the mouse, WASD / arrow keys, the on-screen joystick, or a swipe. Eat candy to grow, grab orbs for powers, and dash or shield to ram rivals — otherwise steer clear!</p>
            <p><button type="button" data-act="obCtrlJ">🕹 Joystick</button> <button type="button" data-act="obCtrlS">👆 Swipe</button> <button type="button" data-act="obCtrlK">⌨ Keyboard</button></p>
            <p><small>Shortcut keys: 1 Magnet · 2 Shield · Space Dash · E Attack · Esc Pause</small></p>`,l.set("obCtrlJ",()=>(g.claims.ctrlPref="Joystick","Steering set to Joystick 🕹")),l.set("obCtrlS",()=>(g.claims.ctrlPref="Swipe","Steering set to Swipe 👆")),l.set("obCtrlK",()=>(g.claims.ctrlPref="Keyboard","Steering set to Keyboard ⌨"))):(P=`<b style="font-size:1.8cqw">3 · Starter gift 🎁</b><p>Welcome to the garden, ${g.name}! Here is a little something to grow with:</p>
            <p style="text-align:center;font-size:4cqw">🎁</p><p style="text-align:center"><b>100 coins + 10 seeds</b></p>
            <p style="text-align:center">${J("onboardGift")?"✓ Gift claimed — happy gardening!":'<button type="button" data-act="obGift" style="font-size:1.4cqw;padding:.6cqw 2cqw">Claim Gift</button>'}</p>`,l.set("obGift",()=>Q("onboardGift",100,0,10)?"Starter gift claimed: +100 coins, +10 seeds! 🌱":"Starter gift already claimed.")),w(190,130,1e3,480,`<p style="text-align:center">${b}</p>`+P+`<p style="text-align:center"><button type="button" data-page="-2">Skip</button> ${x<2?`<button type="button" data-act="obNext" style="${Z}">Next ▶</button>`:`<button type="button" data-page="-2" style="${Z}">Finish ✓</button>`}</p>`),l.set("obNext",()=>(x=Math.min(2,x+1),`Step ${x+1} of 3`))}else if(r===51){W();const b=H("practice",{timer:!0,slow:!1,arrows:!0,endlessApples:!1}),P=(D,B,O)=>`<div class="tglRow"><span>${D}</span><button type="button" class="tgl ${B?"on":""}" data-act="pr_${O}" aria-pressed="${B}" aria-label="${D} toggle"><i></i></button></div>`;w(120,140,660,420,`<b style="font-size:1.8cqw">Train at your own pace 🌿</b>
          <p>No rivals, no pressure — just you and the candy. Your practice preferences are saved.</p>
          <p><small>Note: in this build practice runs use Classic rules and settle like a normal match. Toggles below store your training setup.</small></p>`),w(810,140,440,420,'<b style="font-size:1.6cqw">Training Options</b>'+P("No Timer",b.timer===!1,"timer")+P("Slow Speed",b.slow,"slow")+P("Show Guide Arrows",b.arrows,"arrows")+P("Endless Apples",b.endlessApples,"endlessApples")+'<p><button type="button" data-act="prReset">Reset Boost Cooldowns</button></p>'),$(880,590,290,60,"▶ Start Practice","prStart"),["timer","slow","arrows","endlessApples"].forEach(D=>l.set("pr_"+D,()=>{const B=H("practice",{timer:!0,slow:!1,arrows:!0,endlessApples:!1});return B[D]=!B[D],k("practice",B),`${D==="timer"?"No Timer":D}: ${B[D]?"on":"off"} saved.`})),l.set("prReset",()=>(g.queued=0,"Boost cooldowns reset — no boosts queued now. ⚡")),l.set("prStart",()=>(e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:0})),"Practice run starting — have fun! 🌿"))}else if(r===52){W();const b=g.claims.versusMode||ee,P=[["Race to 25","First to eat 25 candy wins",5],["Arena Battle","Classic arena — outscore your rival",0],["Survive","Endless survival showdown",3]];w(90,170,430,380,`<p style="text-align:center;font-size:5cqw">🐍</p><p style="text-align:center"><b>Player 1 — You (${g.name})</b><br><small>WASD · Shift boost</small></p><p style="text-align:center"><b style="color:#356423">READY ✓</b></p>`),w(855,170,430,380,'<p style="text-align:center;font-size:5cqw">🐍</p><p style="text-align:center"><b>Player 2 — Sparring Rival</b><br><small>Arrow keys · Right Shift boost</small></p><p style="text-align:center"><b style="color:#356423">READY ✓</b></p>'),y(600,250,175,120,'<span style="font-size:3cqw">VS</span>'),w(90,575,1195,90,P.map(([D,B])=>`<button type="button" data-act="vs_${D}" style="${b===D?Z:""}">${D}<br><small>${B}</small></button>`).join("")+"<p><small>Same device duel setup: Player 2 is played by a sparring AI snake in this build (true 2P inputs aren't wired yet). Pick a format, then Start Match.</small></p>"),$(480,685,415,58,"⚔ Start Match","vsStart"),P.forEach(([D])=>l.set("vs_"+D,()=>(ee=D,g.claims.versusMode=D,`Format: ${D}`))),l.set("vsStart",()=>{const D=P.find(B=>B[0]===(g.claims.versusMode||ee))?.[2]??5;return e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:D})),`Versus starting: ${g.claims.versusMode||ee} ⚔`})}else if(r===53){W();const b={T:"🌳",R:"🪨",A:"🍎",P:"🌀",I:"❄️",".":"·"},P=()=>{const O=Array(70).fill(".");return[2,9,60,67].forEach(R=>O[R]="T"),O[24]="R",O[33]="A",O[44]="P",O[52]="I",O[35]="A",O};let D=H("mapGrid",null);(!Array.isArray(D)||D.length!==70)&&(D=P());const B=[["T","🌳 Tree"],["R","🪨 Rock"],["A","🍎 Apple"],["P","🌀 Portal"],["I","❄️ Ice"],[".","🧹 Eraser"]];w(90,130,770,560,'<b style="font-size:1.6cqw">My Meadow Map</b><div class="mapGrid">'+D.map((O,R)=>`<button type="button" class="mapCell" data-act="cell${R}" aria-label="Tile ${R+1}: ${O}">${b[O]??"·"}</button>`).join("")+"</div>"),w(890,130,395,560,'<b style="font-size:1.6cqw">Place</b><p>'+B.map(([O,R])=>`<button type="button" data-act="tool_${O}" style="${I===O?Z:""}">${R}</button>`).join("")+`</p>
          <p><button type="button" data-act="mapSave">Save Map</button> <button type="button" data-act="mapTest" style="${Z}">▶ Test Play</button></p>
          <p><b>My Maps (${g.claims.mapSaved?2:1})</b></p>
          <div class="p1Row"><span class="grow">🌳 Meadow Challenge</span><span><small>default</small></span></div>
          <div class="p1Row"><span class="grow">✏️ My Workshop Map</span><span><small>${g.claims.mapSaved?new Date(Number(g.claims.mapSaved)).toLocaleDateString("en-US"):"not saved yet"}</small></span></div>
          <p><small>Pick a tool, then tap tiles. Test Play runs a Classic match — your layout is your training reference in this build.</small></p>`),B.forEach(([O,R])=>l.set("tool_"+O,()=>(I=O,`Tool: ${R}`))),D.forEach((O,R)=>l.set("cell"+R,()=>{const Y=H("mapGrid",P());if(Y.length!==70){const he=P();Y.splice(0,Y.length,...he)}return Y[R]=I,k("mapGrid",Y),`${b[I]} placed at tile ${R+1}.`})),l.set("mapSave",()=>(g.claims.mapSaved=String(Date.now()),"Workshop map saved! 🗺️")),l.set("mapTest",()=>(e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:0})),"Test Play starting 🌳"))}else if(r===54){W();const b=[{q:"How do I save my garden decorations?",a:"Your garden and decorations save automatically in this browser. Open Decorate, place items, then tap Save Layout."},{q:"Why did my Daily Gift reset?",a:"The Daily Gift (100 coins + 3 seeds) can be claimed once per day from your Inbox. It resets at midnight."},{q:"How do I link my account?",a:"Open Account & Privacy and tap Link Account. In this local version linking is browser-only — your progress stays on this device either way."},{q:"The game is laggy on my device?",a:"Lower the Graphics Quality in Settings (Low), close other tabs, and avoid low-battery saver mode. Restarting the page also helps."},{q:"Where do I spend seeds?",a:"Plant them in My Garden! Sunflowers, tulips, berry bushes and starfruit turn seeds into coins and more seeds."},{q:"How do chapters unlock decorations?",a:"Clear all 4 levels of a chapter to unlock its decoration, then place it in the Decorate editor."}],P=b.map((D,B)=>({...D,i:B})).filter(D=>!G||(D.q+D.a).toLowerCase().includes(G));w(90,120,720,570,`<b style="font-size:1.6cqw">Search questions</b>
          <input id="faqSearch" maxlength="60" placeholder="Search help…" value="${G.replace(/"/g,"&quot;")}">
          <p><button type="button" data-act="faqSearchBtn">Search</button></p>`+(P.length?P.map(D=>`<div class="p1Row" style="align-items:flex-start"><span class="grow"><button type="button" data-act="faq${D.i}" style="width:100%;text-align:left">${U===D.i?"▾":"▸"} ${D.q}</button>${U===D.i?`<br><small>${D.a}</small>`:""}</span></div>`).join(""):"<p>No answers matched — try different words.</p>")),w(840,120,445,570,`<b style="font-size:1.6cqw">Still need help?</b>
          <label for="faqText">Your message</label><input id="faqText" maxlength="200" placeholder="Send Feedback / Report a Bug">
          <p><button type="button" data-act="faqSend">Send Feedback</button></p>
          <p><button type="button" data-act="faqBug" style="background:linear-gradient(#ffb52e,#f08a1d)">Report a Bug</button></p>
          <p><small>We usually reply within 2 days. (In this local build, messages are saved on this device.)</small></p>
          <p><b>System Info</b><br><small>Player ${g.playerId} · Lv.${g.level} · Local Save v1 · Snake Bloom 1.4.0</small></p>`),l.set("faqSearchBtn",()=>(G=(e.querySelector("#faqSearch")?.value??"").trim().toLowerCase(),G?`Results for “${G}”`:"Showing all questions.")),b.forEach((D,B)=>l.set("faq"+B,()=>(U=U===B?-1:B,b[B].q))),l.set("faqSend",()=>e.querySelector("#faqText")?.value.trim()?(g.claims.feedback=String(Number(g.claims.feedback||0)+1),`Feedback saved locally (#${g.claims.feedback}) — thank you! 💌`):"Write your feedback first."),l.set("faqBug",()=>{const D=e.querySelector("#faqText")?.value.trim();return g.claims.bug=String(Number(g.claims.bug||0)+1),`Bug report saved locally (#${g.claims.bug})${D?": “"+D.slice(0,60)+"”":""} 🐛`})}else if(r===55)W(),w(230,110,920,520,`<p style="text-align:center"><b style="font-size:2.2cqw">WHAT'S NEW <small>v1.4.0</small></b></p>
          <div class="p1Row"><span class="grow"><b>v1.4.0 · Today (NEW)</b><br>🐾 Pet companion Pip · 🗺️ Map Workshop · 🏆 Weekend Cup</span></div>
          <div class="p1Row"><span class="grow"><b>v1.3.0</b><br>⭐ Starfruit Festival event · 🌙 Moon Orchard chapter fixes</span></div>
          <div class="p1Row"><span class="grow"><b>v1.2.0</b><br>🎁 Season Rewards · 🖼️ Wardrobe frames</span></div>
          <p style="text-align:center"><button type="button" data-act="seenVer" style="${Z}">GOT IT</button> <button type="button" data-act="updNow">UPDATE NOW</button></p>
          <p style="text-align:center"><small>${g.claims.seenVer==="1.4.0"?"✓ You have seen the v1.4.0 notes.":"Tap Got It to mark as read."}</small></p>`),l.set("seenVer",()=>(g.claims.seenVer="1.4.0",e.close(),"What's New marked as read.")),l.set("updNow",()=>"You are on the latest version ✓ No update needed.");else if(r===56){W();const b=_e.getFullYear(),P=_e.getMonth(),D=new Date(b,P+1,0).getDate(),B=new Date(b,P,1).getDay(),O=["January","February","March","April","May","June","July","August","September","October","November","December"];E||(E=_e.getDate());const R=Object.entries(g.days).filter(([re])=>Date.now()-+new Date(re)<7*864e5).reduce((re,[,De])=>re+De,0),Y=Math.min(5,R),he=E<=15,te=[];for(let re=0;re<B;re++)te.push("<div></div>");for(let re=1;re<=D;re++){const De=re<=15?"🔴":re%5===0?"🔵":re%7===0?"🟣":"";te.push(`<div class="dayCard ${re===E?"now":""}" role="button" tabindex="0" data-act="ev${re}" aria-label="${O[P]} ${re}">${re}<br><span>${De}</span></div>`)}for(let re=1;re<=D;re++)l.set("ev"+re,()=>(E=re,`${O[P]} ${re} selected.`));w(80,140,640,560,`<b style="font-size:1.7cqw">${O[P]} Events</b><div class="dayGrid">${te.join("")}</div>`),w(750,140,540,560,he?`<b style="font-size:1.7cqw">⭐ Starfruit Festival</b><p>Ends on the 15th · Selected: ${O[P]} ${E}</p>
             <p>🪙 1500 coins + 🌱 5 seeds</p><p>Progress ${Y}/5 runs this week ${"●".repeat(Y)}${"○".repeat(5-Y)}</p>
             <p>${J(`evClaim:${b}-${P+1}`)?"✓ Reward claimed this month":Y>=5?`<button type="button" data-act="evClaim" style="${Z}">Claim 1500 Coins + 5 Seeds</button>`:g.claims.evJoin==="1"?"✓ Joined — finish runs to reach 5!":'<button type="button" data-act="evJoin">Join Event</button>'}</p>`:`<b style="font-size:1.7cqw">${O[P]} ${E}</b><p>No festival today — the Starfruit Festival runs on the 1st–15th.</p>`),w(750,600,540,100,'<span>Upcoming: </span><button type="button" data-page="47">🏆 Weekend Cup · Sat–Sun</button> <button type="button" data-page="6">🎁 New Season Rewards</button>'),l.set("evJoin",()=>(g.claims.evJoin="1","Joined the Starfruit Festival! Play matches to reach 5 runs ⭐")),l.set("evClaim",()=>Q(`evClaim:${b}-${P+1}`,1500,0,5)?"Festival reward claimed: 1500 coins + 5 seeds! 🎉":"Festival reward already claimed this month.")}else if(r===57){W();const b=[...g.history].sort((Y,he)=>he.at-Y.at)[0],P=b&&b.mode>=100?b.mode-100:Math.max(0,Math.min(19,ct-1)),D=Rn(P),B=b?b.score:g.best;w(230,150,920,430,`<p style="text-align:center;font-size:2.6cqw">${D?"⭐".repeat(D):"☆☆☆"}</p>
          <p style="text-align:center"><b style="font-size:2.2cqw">Level ${P+1} Cleared!</b></p>
          <p style="text-align:center;font-size:1.5cqw">Score ${z(B)} · Best Combo ${b?.combo??0}x<br>${gn[Math.floor(P/4)].name} · ${xt[P].name}</p>
          <p style="text-align:center"><small>Friends can claim 50 coins from your link — share and grow together! 🌱</small></p>`);const O=`🐍 I cleared Level ${P+1} (${xt[P].name}) with ${D}★ and ${z(B)} points in Snake Bloom!`,R=()=>{navigator.clipboard?.writeText(`${O} ${location.href}`).catch(()=>{})};$(300,610,240,58,"🔗 Share","shareNative"),$(565,610,240,58,"📋 Copy Link","shareCopy"),$(830,610,240,58,"🖼️ Save Image","shareSave"),l.set("shareCopy",()=>(R(),"Share link copied to clipboard ✓")),l.set("shareNative",()=>navigator.share?(navigator.share({title:"Snake Bloom",text:O,url:location.href}).catch(()=>{}),"Opening your share options…"):(R(),"Share text copied (native share unavailable here) ✓")),l.set("shareSave",()=>{const Y=document.createElement("canvas");Y.width=1376,Y.height=768;const he=Y.getContext("2d"),te=new Image;return te.onload=()=>{he&&(he.drawImage(te,0,0,1376,768),he.fillStyle="rgba(52,34,17,0.88)",he.beginPath(),he.roundRect(760,250,520,250,28),he.fill(),he.fillStyle="#fff6d2",he.textAlign="center",he.font="900 64px system-ui",he.fillText(`Level ${P+1} Cleared!`,1020,340),he.font="700 40px system-ui",he.fillText(`Score ${z(B)} · Combo ${b?.combo??0}x`,1020,410),he.fillText(xt[P].name,1020,465),Y.toBlob(re=>{if(!re)return;const De=document.createElement("a");De.href=URL.createObjectURL(re),De.download="snake-bloom-share.png",De.click(),setTimeout(()=>URL.revokeObjectURL(De.href),2e3)}))},te.src="/enrich/23-share-card.png","Rendering your share image… 🖼️"})}else if(r===33){W();const b=de();y(1050,90,240,66,`<span>Friends</span><b style="font-size:1.8cqw">${b.length} / 50</b>`),w(90,130,810,540,b.map((P,D)=>`<div class="p1Row"><span class="grow">🐍 <b>${P.name}</b><br><small>Lv.${P.level} · ${P.title}</small></span><span>${P.online?'<span style="color:#356423">● Online</span>':'<span style="color:#888">● Offline</span>'} <button type="button" data-act="fv${D}">Visit</button> <button type="button" data-act="fc${D}">💬</button> <button type="button" data-act="fp${D}">Profile</button></span></div>`).join("")+`<p style="text-align:center"><button type="button" data-page="59" style="${Z}">➕ Add Friends</button></p>`),w(930,130,355,540,`<b style="font-size:1.7cqw">Your Garden</b>
          <p>🐍 <b>${g.name}</b><br><small>Lv.${g.level} · ${En[g.title]}</small></p>
          <p>🪙 ${z(g.coins)} · 💎 ${z(g.gems)} · 🌱 ${z(g.seeds)}</p>
          <p>🏆 Best score ${z(g.best)} · Wins ${z(g.wins)}</p>
          <p><button type="button" data-page="34">My Garden</button> <button type="button" data-page="35">Decorate</button></p>
          <p><small>Friends in this local version live on this device — visit, chat and gift right here. Nothing leaves your browser.</small></p>`),b.forEach((P,D)=>{l.set("fv"+D,()=>(L=P.name,ge(60),`Visiting ${P.name}'s garden 🌸`)),l.set("fc"+D,()=>(L=P.name,C=P.name,ge(62),`Chat with ${P.name} 💬`)),l.set("fp"+D,()=>(L=P.name,ge(61),`${P.name}'s profile`))})}else if(r===59){W(33);const b=[{name:"PlayerA",id:"10020030",level:15,title:"Sprout Master"},{name:"PlayerB",id:"10020031",level:22,title:"Bloom Herald"},{name:"PlayerC",id:"10020032",level:30,title:"Star Collector"},{name:"Sunny06",id:"10020033",level:8,title:"First Steps"},{name:"MintyMeadow",id:"108756568",level:12,title:"Star Collector"}];let P=H("friendRequests",["Fern","Ollie","Juniper"]);const D=de(),B=q,O=b.filter(R=>!D.some(Y=>Y.name===R.name)&&(!B||R.name.toLowerCase().includes(B)||R.id.includes(B)));w(90,130,640,540,`<b style="font-size:1.7cqw">Search</b>
          <label for="friendSearch">Search by Player ID or Name</label>
          <input id="friendSearch" maxlength="40" placeholder="Name or ID…" value="${B.replace(/"/g,"&quot;")}">
          <p><button type="button" data-act="fsearch">Search</button></p>
          <p>▦ QR code scan is not available in this local version — search by name or ID instead.</p>
          <p><b>Suggested Friends</b></p>`+(O.length?O.map((R,Y)=>`<div class="p1Row"><span class="grow">🐍 <b>${R.name}</b><br><small>Lv.${R.level} · ${R.title} · ID ${R.id}</small></span><span><button type="button" data-act="addf_${R.name}">Add</button></span></div>`).join(""):"<p>No matches — try another name or ID.</p>")),w(760,130,525,540,`<b style="font-size:1.7cqw">Friend Requests (${P.length})</b>`+(P.length?P.map((R,Y)=>`<div class="p1Row"><span class="grow">🐍 <b>${R}</b></span><span><button type="button" data-act="reqA${Y}">Accept</button> <button type="button" data-act="reqR${Y}">Decline</button></span></div>`).join(""):"<p>No pending requests.</p>")+`<p><small>Friends: ${D.length}/50. Requests you accept join your Friend Garden.</small></p>`),l.set("fsearch",()=>(q=(e.querySelector("#friendSearch")?.value??"").trim().toLowerCase(),q?`Showing matches for “${q}”`:"Showing all suggestions.")),b.forEach(R=>l.set("addf_"+R.name,()=>{const Y=de();return Y.some(he=>he.name===R.name)?`${R.name} is already your friend.`:Y.length>=50?"Friend list is full (50/50).":(Y.push({name:R.name,level:R.level,title:R.title,online:!0,score:R.level*3e3,wins:R.level*9,likes:R.level*7}),k("friends",Y),`${R.name} added to your Friend Garden! 🌸`)})),P.forEach((R,Y)=>{l.set("reqA"+Y,()=>{const he=de();he.some(re=>re.name===R)||he.push({name:R,level:10+Y*2,title:"Bloom Herald",online:Y%2===0,score:3e4+Y*4e3,wins:80+Y*15,likes:50+Y*12}),k("friends",he);const te=H("friendRequests",[]);return k("friendRequests",te.filter(re=>re!==R)),`${R} accepted and added! 🎉`}),l.set("reqR"+Y,()=>{const he=H("friendRequests",[]);return k("friendRequests",he.filter(te=>te!==R)),`Request from ${R} declined.`})})}else if(r===60){W(33);const b=me(L);y(90,90,460,86,`<span>🌸 ${b.name}</span><b>Lv.${b.level} · ${b.title}</b>`);const P=[[16,46],[58,30],[76,52],[30,72],[66,76]];qn.forEach((D,B)=>{if(b.level<(B+1)*4)return;const O=document.createElement("span");O.setAttribute("aria-hidden","true"),O.style.cssText=`position:absolute;left:${P[B][0]}%;top:${P[B][1]}%;width:6%;opacity:.92;pointer-events:none`,O.innerHTML=D.svg.replace("<svg",'<svg width="100%"'),O.title=`${b.name}'s ${D.label}`,Fe.append(O)}),w(880,120,405,330,`<b style="font-size:1.7cqw">${b.name}'s Garden</b>
          <p>❤️ Likes: <b>${b.likes}</b></p>
          <p><button type="button" data-act="visitLike">🤎 Like Garden</button></p>
          <p><button type="button" data-act="visitGift">🎁 Give Gift · 20 🪙</button></p>
          <p><small>Local demo garden on this device. Decorations shown are ones ${b.name} has unlocked (Lv.${b.level}).</small></p>`),l.set("visitLike",()=>{const D=`likeDay:${b.name}`;if(g.claims[D]===be)return`You already liked ${b.name}'s garden today.`;g.claims[D]=be;const B=me(b.name);return B.likes++,Ue(B),`Liked ${b.name}'s garden! ❤️`}),l.set("visitGift",()=>{const D=`gift60:${b.name}`;return g.claims[D]===be?`Gift already sent to ${b.name} today.`:g.coins<20?"A gift costs 20 coins — play a match to earn more!":(g.coins-=20,g.claims[D]=be,`Gift sent to ${b.name}! 🎁 They will love it.`)})}else if(r===61){W(33);const b=me(L);w(80,130,430,540,`<p style="text-align:center;font-size:5cqw">🐍</p>
          <p style="text-align:center"><b style="font-size:1.9cqw">${b.name}</b><br><small>Lv.${b.level} · ${b.title}<br>ID: ${1e7+b.level*7919}</small></p>
          <p style="text-align:center"><button type="button" data-act="pfVisit" style="${Z}">Visit Garden</button></p>
          <p style="text-align:center"><button type="button" data-act="pfChat">Chat</button></p>
          <p style="text-align:center"><button type="button" data-act="pfGift">Send Gift · 50 🪙</button></p>`),w(540,130,745,540,`<b style="font-size:1.7cqw">Stats</b>
          <div class="p1Row"><span class="grow">🏆 Best Score</span><span><b>${z(b.score)}</b></span></div>
          <div class="p1Row"><span class="grow">🏅 Wins</span><span><b>${b.wins}</b></span></div>
          <div class="p1Row"><span class="grow">⭐ Level</span><span><b>${b.level}</b></span></div>
          <div class="p1Row"><span class="grow">🌿 Trail Stars (approx.)</span><span><b>${Math.min(60,b.level*3)}</b></span></div>
          <div class="p1Row"><span class="grow">🐍 Skins Owned (approx.)</span><span><b>${Math.min(8,2+Math.floor(b.level/3))}</b></span></div>
          <p><b>Recent Matches</b></p>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <p><small>Local demo profile — stats are simulated for this browser-only friend.</small></p>`),l.set("pfVisit",()=>(ge(60),`Visiting ${b.name}'s garden 🌸`)),l.set("pfChat",()=>(C=b.name,ge(62),`Chat with ${b.name} 💬`)),l.set("pfGift",()=>{const P=`gift61:${b.name}`;return g.claims[P]===be?`Gift already sent to ${b.name} today.`:g.coins<50?"This gift costs 50 coins — play a match to earn more!":(g.coins-=50,g.claims[P]=be,`Gift sent to ${b.name}! 🎁`)})}else if(r===62){W(33);const b=de();(!C||!b.some(O=>O.name===C))&&(C=b[0]?.name??"Flora");const P=O=>[{from:"them",text:`Hi ${g.name}! Your garden looks fantastic! 🌸`},{from:"me",text:"Thanks! Just working on my daily quests."}];let D=H("chat:"+C,null);Array.isArray(D)||(D=P(),k("chat:"+C,D)),w(80,120,360,480,'<b style="font-size:1.7cqw">Chats</b>'+b.map((O,R)=>`<div class="p1Row"><span class="grow">🐍 <b>${O.name}</b><br><small>${O.online?"Online":"Offline"} · Lv.${O.level}</small></span><span>${O.name===C?"<b>Open ✓</b>":`<button type="button" data-act="ch${R}">Open</button>`}</span></div>`).join("")),w(470,120,820,480,`<b style="font-size:1.7cqw">💬 ${C}</b><div style="margin-top:.6cqw">`+D.map(O=>O.from==="me"?`<div class="chatMe"><span class="chatBubble">${O.text}</span></div>`:`<div><span class="chatBubble">${O.text}</span></div>`).join("")+"</div>"),w(470,620,820,110,`<label for="chatInput">Message ${C}</label>
          <div style="display:flex;gap:.6cqw"><input id="chatInput" maxlength="140" placeholder="Type a message…" style="flex:1;margin:.2cqw 0"><button type="button" data-act="chatSend" style="${Z}">Send</button></div>`);const B=["That sounds lovely! 🌸","Thanks! Just working on my daily quests too.","Do you have any spare sunseeds? I'm running low.","Sure thing — good luck with the harvest! 🍀","Nice! Race you to the next chapter? 🏁","Your garden is blooming beautifully lately ✨"];b.forEach((O,R)=>l.set("ch"+R,()=>(C=O.name,`Chatting with ${O.name} 💬`))),l.set("chatSend",()=>{const R=(e.querySelector("#chatInput")?.value??"").trim();if(!R)return"Type a message first.";const Y=H("chat:"+C,P());return Y.push({from:"me",text:R}),Y.push({from:"them",text:B[Y.length%B.length]}),k("chat:"+C,Y.slice(-40)),`Message sent to ${C} 💌`})}else if(r===63){W(),["🌍 World","👥 Friends"].forEach((R,Y)=>{const he=$(560+Y*200,100,180,50,R,"rank"+Y);F===Y&&he.classList.add("gold"),l.set("rank"+Y,()=>(F=Y,Y===0?"World rankings (demo board)":"Friend rankings"))});const b=Math.max(g.best,1e3),P=["🇺🇸","🇯🇵","🇬🇧","🇰🇷","🇩🇪","🇧🇷","🇫🇷","🇨🇦"],D=[{name:"TopPlayer1",score:Math.round(b*3.1)},{name:"Challenger2",score:Math.round(b*2.7)},{name:"RunnerUp3",score:Math.round(b*2.3)},{name:"PlayerFour",score:Math.round(b*1.8)},{name:"PlayerUp3",score:Math.round(b*1.4)},{name:"PlayerSix",score:Math.round(b*1.1)}].map((R,Y)=>({...R,flag:P[Y%P.length]})),B=F===0?[...D,{name:g.name,score:g.best,flag:"⭐"}]:[...de().map(R=>({name:R.name,score:R.score,flag:"🐍"})),{name:g.name,score:g.best,flag:"⭐"}];B.sort((R,Y)=>Y.score-R.score);const O=B.findIndex(R=>R.name===g.name);w(250,175,876,490,`<b style="font-size:1.7cqw">${F===0?"🌍 World Ranking":"👥 Friend Ranking"}</b>
          <p><small>Season ends Sunday · simulated rivals in this local version — your score is real.</small></p>`+B.map((R,Y)=>`<div class="p1Row" ${R.name===g.name?'style="background:#ffe9b0;border-radius:.6cqw"':""}><span class="grow">#${Y+1} ${R.flag} <b>${R.name}</b>${R.name===g.name?" (You)":""}</span><span>${z(R.score)}</span></div>`).join("")+`<p>Your rank: <b>#${O+1}</b> · Best score ${z(g.best)}</p>`)}else if(r===64){W();const b=g.claims.ctrlMode||M;w(140,140,1100,420,`<b style="font-size:1.9cqw;text-align:center;display:block">How to Play 🐍</b>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">🐍 <b>Steer</b> — mouse, WASD/arrows, joystick or swipe. Coast in smooth curves!</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">🍎 <b>Eat Candy</b> — grow longer, score points, evolve. Combos multiply your score!</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">⚡ <b>Boost & Skills</b> — grab orbs: 1 Magnet · 2 Shield · Space Dash · E to attack with Fire/Ice.</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">⚠️ <b>Avoid Rivals</b> — ram with dash/shield or get rammed. Steer clear of bigger snakes!</span></div>`),w(140,580,1100,130,"<span><b>Controls:</b> </span>"+["Keyboard","Mouse","Touch"].map((P,D)=>`<button type="button" data-act="hc${D}" style="${b===P?Z:""}">${P==="Keyboard"?"⌨":P==="Mouse"?"🖱":"👆"} ${P}</button>`).join(" ")+` <button type="button" data-act="hcPlay" style="${Z}">▶ Got it · Play</button>`),["Keyboard","Mouse","Touch"].forEach((P,D)=>l.set("hc"+D,()=>(M=P,g.claims.ctrlMode=P,`Controls: ${P}`))),l.set("hcPlay",()=>(e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:0})),"Good luck out there! 🐍"))}else if(r===65){W(49),S||(S=Math.min(19,ct));const b=Math.max(0,Math.min(19,S)),P=xt[b],D=Math.floor(b/4),B=[];P.portals&&B.push("🌀 Portals: step through to teleport across the grove"),P.movers&&B.push(`🪨 Moving rocks: ${P.movers} boulders patrol the path`),P.ice&&B.push("❄️ Ice: steering is slippery — plan turns early"),B.length||B.push("🌿 A peaceful grove — no special hazards");const O=Rn(b),R=b>ct;w(90,130,560,540,`<p style="text-align:center;font-size:6cqw;line-height:1.3">${D===0?"🌸":D===1?"🍯":D===2?"🌙":D===3?"❄️":"🌅"}</p>
          <p style="text-align:center"><b style="font-size:1.9cqw">${P.name}</b><br><small>Chapter ${D+1} · ${gn[D].name}</small></p>`),w(690,130,595,540,`<b style="font-size:1.7cqw">Level ${b+1} · ${gn[D].name}</b>
          <p>🍎 <b>GOAL:</b> Collect ${P.candy} candy in ${P.seconds}s</p>`+B.map(Y=>`<p>${Y}</p>`).join("")+`<p>⭐ Clear Level · Finish with 25% time left · 15x Combo</p>
             <p>Your stars: <b>${O?"★".repeat(O):"not cleared yet"}</b>${R?"<br>🔒 Clear the previous level to unlock this one.":""}</p>
             <p><button type="button" data-act="lvPrev" ${b===0?"disabled":""}>◀ Prev</button> <button type="button" data-act="lvNext" ${b===19?"disabled":""}>Next ▶</button> <button type="button" data-page="49">Chapter Story</button></p>`),$(760,600,450,62,R?"🔒 Locked":"▶ PLAY LEVEL","lvPlay"),l.set("lvPrev",()=>(S=Math.max(0,b-1),`Level ${S+1}: ${xt[S].name}`)),l.set("lvNext",()=>(S=Math.min(19,b+1),`Level ${S+1}: ${xt[S].name}`)),l.set("lvPlay",()=>b>ct?"This level is locked — clear the previous level first.":(e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:100+b})),`Level ${b+1} starting — good luck! 🍎`))}else if(r===66){W(11);const b=g.claims.linkGoogle==="1",P=g.claims.linkGitHub==="1";w(140,150,520,470,`<b style="font-size:1.8cqw">Player Profile</b>
          <p>🐍 <b>${g.name}</b><br><small>ID: ${g.playerId} · Lv.${g.level}</small></p>
          <p><span style="background:#65c22d;color:#fff;padding:.2cqw .8cqw;border-radius:.6cqw">Local Save ✓</span></p>
          <label for="linkEmail">Email Address</label>
          <input id="linkEmail" type="email" maxlength="60" placeholder="example@email.com" value="${(g.claims.linkEmail??"").replace(/"/g,"&quot;")}">
          <p><button type="button" data-act="linkEmail">Link by Email</button></p>`),w(720,150,520,470,`<b style="font-size:1.8cqw">Social Linking</b>
          <div class="p1Row"><span class="grow">G Continue with Google<br><small>${b?"Linked ✓":"Not linked"}</small></span><span><button type="button" data-act="linkGoogle">${b?"Unlink":"Link"}</button></span></div>
          <div class="p1Row"><span class="grow">🐙 Continue with GitHub<br><small>${P?"Linked ✓":"Not linked"}</small></span><span><button type="button" data-act="linkGitHub">${P?"Unlink":"Link"}</button></span></div>
          <p><small>Demo linking in this local version: states are saved in this browser only — no real Google/GitHub sign-in happens, and your progress is safest here either way.</small></p>`),l.set("linkEmail",()=>{const D=e.querySelector("#linkEmail")?.value.trim()??"";return!D.includes("@")||D.length<5?"Enter a valid email address.":(g.claims.linkEmail=D,`Email linked locally: ${D} ✓`)}),l.set("linkGoogle",()=>(g.claims.linkGoogle=b?"":"1",b?"Google unlinked.":"Google linked (local demo) ✓")),l.set("linkGitHub",()=>(g.claims.linkGitHub=P?"":"1",P?"GitHub unlinked.":"GitHub linked (local demo) ✓"))}else r===67&&(W(),w(150,100,1076,580,'<b style="font-size:2cqw">✨ More in the Garden</b>'+[["🌱 Grow & Collect",[["My Garden",34,"🌱"],["Decorate",35,"🎨"],["Pet Companion",46,"🐾"],["Star Rewards",38,"⭐"],["Collection",41,"🏆"],["Wardrobe",40,"🧥"]]],["🎡 Daily Fun",[["Lucky Spin",43,"🎡"],["Monthly Calendar",44,"📅"],["Weekend Cup",47,"🏆"],["Event Calendar",56,"🎪"],["Gift Code",48,"🎁"],["Welcome Back",45,"👋"]]],["👥 Social (local)",[["Friend Garden",33,"🌸"],["Add Friends",59,"➕"],["Online Rankings",63,"🌍"],["Notifications",39,"🔔"]]],["❓ Learn & Help",[["How to Play",64,"🐍"],["Getting Started",50,"🌟"],["Chapter Stories",49,"📖"],["Practice Field",51,"🌿"],["Local Versus",52,"⚔"],["Map Workshop",53,"🗺️"],["Help & FAQ",54,"💡"],["What's New",55,"📰"],["Level Briefing",65,"🍎"],["Share Card",57,"🔗"],["Settings+",42,"⚙"],["Link Account",66,"🔗"]]]].map(([P,D])=>`<p style="margin-top:.7cqw"><b>${P}</b></p><p>`+D.map(([B,O,R])=>`<button type="button" data-page="${O}">${R} ${B}</button>`).join(" ")+"</p>").join("")));e.replaceChildren(Fe);return}if(r===34){const ce=document.createElement("section");ce.className="redoPage",ce.setAttribute("aria-label","My Garden"),ce.style.backgroundImage="url(/enrich/01-planting-garden.png)";const Se=(z,H,k,J,Q)=>(z.style.cssText+=`left:${H/13.76}%;top:${k/7.68}%;width:${J/13.76}%;height:${Q/7.68}%`,z),Fe=(z,H,k,J,Q)=>{const j=document.createElement("div");return j.className="redoChip",j.innerHTML=Q,Se(j,z,H,k,J),ce.append(j),j},ke=(z,H,k,J,Q,j)=>{const Z=document.createElement("button");return Z.type="button",Z.className="redoBtn",Z.textContent=Q,Z.setAttribute("aria-label",Q),j&&(Z.dataset.act=j),Se(Z,z,H,k,J),ce.append(Z),Z},w=ke(22,16,118,46,"← Back");w.dataset.page="-1";const y=document.createElement("output");y.setAttribute("role","status"),y.textContent=ve,ce.append(y);const $=oe(),W=Date.now();Fe(1128,26,202,104,`<span>Seeds</span><b style="font-size:2cqw">${g.seeds}</b>`),Fe(1122,150,208,86,`<span>Harvest Ready</span><b style="font-size:1.8cqw" id="gardenReady">${$.filter(z=>li(z,W)==="ready").length}</b>`);const ie=ke(1242,302,100,100,"💧","water");ie.className="redoBtn hotspot",ie.setAttribute("aria-label","Water growing crops"),Ot.forEach((z,H)=>{const k=ke([185,465,740,1025][H],688,125,50,h===H?"✔ Plant":"Plant","seed"+H);h===H&&k.classList.add("gold"),k.title=`${z.name} · ${z.seeds} seeds · grows in ${z.grow}s`,k.setAttribute("aria-label",`Select ${z.name}, costs ${z.seeds} seeds, grows in ${z.grow} seconds`)}),$.forEach((z,H)=>{const k=document.createElement("button");k.type="button",k.className="bedBtn",k.style.cssText=`left:${ue[H][0]}%;top:${ue[H][1]}%;width:12%;height:14%`,k.dataset.act="bed"+H;const J=li(z,W);k.setAttribute("aria-label",z.t<0?`Empty bed ${H+1}. Plant selected ${Ot[h].name}`:J==="ready"?`${Ot[z.t].name} ready to harvest`:`${Ot[z.t].name} growing, ${Za(z,W)} seconds left`),k.innerHTML='<span class="bedState" data-bed-state="'+H+'"></span>',ce.append(k)}),l.set("water",()=>{const z=oe(),H=zv(z,Date.now());return Ee(z),H?`Watered ${H} crop${H>1?"s":""} — they will finish sooner 💧`:"No thirsty crops to water right now."}),Ot.forEach((z,H)=>l.set("seed"+H,()=>(h=H,`${z.icon} ${z.name} selected · ${z.seeds} seeds · ready in ${z.grow}s. Tap an empty bed!`))),$.forEach((z,H)=>l.set("bed"+H,()=>{const k=oe(),J=Date.now(),Q=li(k[H],J);if(Q==="ready"){const Z=Bv(g,k,H,J);return Ee(k),Z}if(Q==="growing")return`${Ot[k[H].t].icon} ${Ot[k[H].t].name} is growing — ready in ${Za(k[H],J)}s. Water it with the can!`;const j=Ov(g,k,h,H,J);return Ee(k),j})),e.replaceChildren(ce);return}if(r===35){const ce=document.createElement("section");ce.className="redoPage",ce.setAttribute("aria-label","Decorate Garden"),ce.style.backgroundImage="url(/enrich/02-decor-editor.png)";const Se=(k,J,Q,j,Z)=>(k.style.cssText+=`left:${J/13.76}%;top:${Q/7.68}%;width:${j/13.76}%;height:${Z/7.68}%`,k),Fe=(k,J,Q,j,Z="")=>{const pe=document.createElement("div");return pe.className="redoPanel",pe.innerHTML=Z,Se(pe,k,J,Q,j),ce.append(pe),pe},ke=(k,J,Q,j,Z,pe)=>{const de=document.createElement("button");return de.type="button",de.className="redoBtn",de.textContent=Z,de.setAttribute("aria-label",Z),pe&&(de.dataset.act=pe),Se(de,k,J,Q,j),ce.append(de),de},w=ke(22,16,118,46,"← Back");w.dataset.page="-1";const y=document.createElement("output");y.setAttribute("role","status"),y.textContent=ve,ce.append(y);const $=Te(),W=$.theme;(v<0||!xe(v))&&(v=qn.findIndex((k,J)=>xe(J)));const ie=document.createElement("button");ie.type="button",ie.className="decorSceneBtn"+(W==="night"?" night":""),ie.style.cssText="left:7.6%;top:8.5%;width:59.6%;height:87.2%",ie.dataset.act="place",ie.setAttribute("aria-label","Garden scene. Activate to place the selected decoration there"),qn.forEach((k,J)=>{const Q=$.placed[J];if(!Q||!xe(J))return;const j=document.createElement("span");j.className="decorToken"+(J===v?" sel":""),j.style.cssText=`left:${Q.x}%;top:${Q.y}%`,j.innerHTML=k.svg,j.title=k.label,ie.append(j)}),ce.append(ie),Fe(955,68,382,497,'<b style="font-size:1.9cqw">My Decorations</b>'+qn.map((k,J)=>{const Q=xe(J),j=Q&&!!$.placed[J];return`<div class="decoItem${Q?"":" locked"}"><span class="dic">${k.svg}</span><span><b>${k.label}</b><small>${Q?j?"Placed in your garden":"Chapter reward · unlocked":`🔒 Clear Chapter ${J+1}: ${gn[J].name}`}</small></span><button type="button" data-act="selDeco${J}" aria-label="${Q?`Select ${k.label}`:`${k.label} locked`}">${Q?j?"Move":"Place":"Locked"}</button></div>`}).join("")+'<p style="margin-top:.8cqw">Pick a decoration, then tap the garden to place it there.</p>');const z=ke(1022,622,118,42,"☀ Day","themeDay");W==="day"&&z.classList.add("gold");const H=ke(1152,622,118,42,"🌙 Night","themeNight");W==="night"&&H.classList.add("gold"),ke(1042,672,222,48,"Save Layout","decorSave"),l.set("themeDay",()=>{const k=Te();return k.theme="day",Ne(k),"Day theme saved ☀"}),l.set("themeNight",()=>{const k=Te();return k.theme="night",Ne(k),"Night theme saved 🌙"}),l.set("decorSave",()=>{const k=Te();return Ne(k),`Layout saved · ${k.theme==="night"?"Night 🌙":"Day ☀"} theme`}),qn.forEach((k,J)=>l.set("selDeco"+J,()=>xe(J)?(v=J,Te().placed[J]?`${k.label} selected — tap the garden to move it.`:`${k.label} selected — tap the garden to place it.`):`${k.label} is locked — clear Chapter ${J+1} (${gn[J].name}) to unlock it.`)),e.replaceChildren(ce);return}if(r===37){const ce=[{title:"Terms of Service",body:"<p>Welcome to Snake Bloom. Please review these terms carefully.</p><p>Your progress, coins and unlocks are stored only in this browser. Clearing site data deletes them.</p><p>This version offers no purchases with real money and charges nothing. Play is free and no server account is required.</p><p>Please do not tamper with local save data using automated tools. Local accounts and the Google/GitHub buttons are browser-only demos — no email is verified by those providers.</p>"},{title:"Privacy Policy",body:"<p>Your privacy is a priority. This game does not collect, send or sell personal data. There is no server account.</p><p>Game progress and your optional local sign-in are stored only in this browser.</p><p>Clearing site data deletes everything stored here.</p>"},{title:"Age Notice",body:"<p>No age verification is required for this local version.</p><p>The game is designed for general audiences. If you are under the age required in your region, please play with a parent or guardian’s permission.</p><p>This version offers no chat with other players and no purchases with real money.</p>"}],Se=document.createElement("section");Se.className="redoPage",Se.setAttribute("aria-label","Legal Center"),Se.style.backgroundImage="url(/missing/07-legal-center.png)";const Fe=(z,H,k,J,Q)=>(z.style.cssText+=`left:${H/13.76}%;top:${k/7.68}%;width:${J/13.76}%;height:${Q/7.68}%`,z),ke=(z,H,k,J,Q="")=>{const j=document.createElement("div");return j.className="redoPanel",j.innerHTML=Q,Fe(j,z,H,k,J),Se.append(j),j},w=(z,H,k,J,Q,j)=>{const Z=document.createElement("button");return Z.type="button",Z.className="redoBtn",Z.textContent=Q,Z.setAttribute("aria-label",Q),j&&(Z.dataset.act=j),Fe(Z,z,H,k,J),Se.append(Z),Z},y=w(22,16,118,46,"← Back");y.dataset.page="11";const $=document.createElement("output");$.setAttribute("role","status"),$.textContent=ve,Se.append($),ce.forEach((z,H)=>{const k=w(128,[138,298,458][H],262,118,"","legal"+H);k.className="redoBtn hotspot",k.setAttribute("aria-label",`Read ${z.title}`),H===_&&(k.style.boxShadow="inset 0 0 0 .4cqw #ffb52e")});const W=g.claims.legalAgree==="1",ie=ce[_];ke(438,112,838,578,`<h3 style="text-align:center;font-size:2cqw;margin:.2cqw 0 1cqw">${ie.title}</h3>`+ie.body+`<div style="display:flex;align-items:center;gap:1cqw;margin-top:1.4cqw;flex-wrap:wrap"><button type="button" data-act="legalAgree" aria-pressed="${W}">${W?"☑":"☐"} I have read and agree</button><button type="button" data-act="legalSave">Save</button><button type="button" data-page="11">Close</button></div>`),ce.forEach((z,H)=>l.set("legal"+H,()=>(_=H,`${z.title} — review it, then tick the box to agree.`))),l.set("legalAgree",()=>(g.claims.legalAgree=g.claims.legalAgree==="1"?"":"1",g.claims.legalAgree==="1"?"Thanks — agreement recorded in this browser.":"Agreement removed.")),l.set("legalSave",()=>`Legal preferences saved${g.claims.legalAgree==="1"?" · agreement on ✓":""}.`),e.replaceChildren(Se);return}if(n.includes(r)){const ce={0:"01-7day-checkin",1:"02-online-rewards",2:"07-treasure-chests",3:"08-events",5:"04-weekly-quests",6:"09-season-rewards",7:"10-achievements",8:"05-local-rankings",9:"06-garden-shop",10:"11-coin-deals",11:"12-account-privacy",31:"05-local-rankings",32:"05-local-rankings"},Se=document.createElement("section");Se.className="redoPage",Se.style.backgroundImage=`url(/redo12/${ce[r]}.png)`;const Fe=(k,J,Q,j,Z)=>(k.style.cssText+=`left:${J/13.76}%;top:${Q/7.68}%;width:${j/13.76}%;height:${Z/7.68}%`,k),ke=(k,J,Q,j,Z="")=>{const pe=document.createElement("div");return pe.className="redoPanel",pe.innerHTML=Z,Fe(pe,k,J,Q,j),Se.append(pe),pe},w=(k,J,Q,j,Z)=>{const pe=document.createElement("div");return pe.className="redoChip",pe.innerHTML=Z,Fe(pe,k,J,Q,j),Se.append(pe),pe},y=(k,J,Q,j,Z,pe)=>{const de=document.createElement("button");return de.type="button",de.className="redoBtn",de.textContent=Z,de.setAttribute("aria-label",Z),pe&&(de.dataset.act=pe),Fe(de,k,J,Q,j),Se.append(de),de},$=y(22,16,118,46,"← Back");$.dataset.page="-1";const W=document.createElement("output");W.setAttribute("role","status"),W.textContent=ve,Se.append(W);const ie=k=>k.toLocaleString("en-US"),z=(k,J=0)=>{g.coins+=k,g.earned+=k,g.gems+=J},H=g.claims;if(r===0){const k=H.sign||"",J=$e(-1).toDateString(),Q=k===be||k===J?Number(H.streak||0):0,j=Q>0&&Q%7===0?7:Q%7,Z=[{label:"100 coins",coins:100,gems:0,seeds:0},{label:"150 coins",coins:150,gems:0,seeds:0},{label:"5 gems",coins:0,gems:5,seeds:0},{label:"250 coins",coins:250,gems:0,seeds:0},{label:"5 seeds",coins:0,gems:0,seeds:5},{label:"10 gems",coins:0,gems:10,seeds:0},{label:"500 coins + 10 gems",coins:500,gems:10,seeds:0}],pe=ke(168,116,1208,244);if(pe.className="redoPanel dayGrid",pe.innerHTML=Z.map((de,me)=>{const Ue=me<j,b=me===j&&k!==be;return`<div class="dayCard ${Ue?"done":b?"now":""}"><b>Day ${me+1}</b><span>${de.label}</span><em>${Ue?"✓ Claimed":b?"▶ Next":""}</em></div>`}).join(""),ke(152,476,1136,132,`<b>Streak ${Q} day${Q===1?"":"s"}</b><br><span>${k===be?"Checked in today — come back tomorrow.":"Check in every day to grow your streak. Missing a day restarts it."} Day 7 pays the big prize: 500 coins + 10 gems.</span>`),k!==be){const de=Z[j%7];l.set("sign",()=>{const me=k===J?Number(H.streak||0)+1:1;H.streak=String(me),H.sign=be,g.coins+=de.coins,g.earned+=de.coins,g.gems+=de.gems,g.seeds+=de.seeds}),y(936,624,288,68,`Claim · ${de.label}`,"sign")}else w(936,624,288,68,"<span>✓ Signed in today</span>")}else if(r===1){w(196,540,248,104,"<small>TODAY</small><time data-online>0:00</time>");const k=[5,15,30,60],J=["1 Apple","100 Coins","5 Gems","Chest Key"],Q=k.map((j,Z)=>{const pe="online"+(Z+1),de=H[pe]===N,me=g.online>=j*60&&!de;return me&&l.set(pe,()=>{H[pe]!==N&&(Z===0&&(H.apples=String((Number(H.apples)||0)+1)),Z===1&&z(100),Z===2&&z(0,5),Z===3&&(H.keys=String((Number(H.keys)||0)+1)),H[pe]=N)}),`<article><div><span>Play ${j} min · ${J[Z]}</span><small>${de?"Claimed":me?"Ready to claim":`${Math.floor(g.online/60)}/${j} min`}</small></div><button data-act="${pe}" ${me?"":"disabled"}>${de?"✓":me?"Claim":"🔒"}</button></article>`}).join("");ke(516,148,732,548,`<p><b>Online rewards</b> · Today ${Math.floor(g.online/60)} min</p><progress max="3600" value="${Math.min(3600,Math.floor(g.online))}"></progress>${Q}`)}else if(r===2){const k=Number(H.keys)||0,J=["Silver Chest","Gold Chest","Rainbow Chest"],Q=[60,100,150],j=[1,3,5],Z=J.map((pe,de)=>{l.set("open"+de,()=>{if(H.chest===N){Ut({message:"Chest already opened today. Come back tomorrow!"});return}Ge>=j[de]?(H.chest=N,z(Q[de])):k>de?(H.chest=N,H.keys=String(k-de-1),z(Q[de])):Ut({message:`${pe} needs ${j[de]} match(es) today or ${de+1} key(s). You have ${Ge} match(es) and ${k} key(s).`})});const me=H.chest===N;return`<article><div><span>${pe}</span><small>${me?"Opened today":`Free after ${j[de]} matches today · or ${de+1} key(s) · +${Q[de]} coins`}</small></div><button data-act="open${de}" ${me?"disabled":""}>${me?"✓ Opened":"Open"}</button></article>`}).join("");ke(752,140,536,528,`<p><b>Today's matches ${Ge}</b> · Keys ${k}</p>${Z}<p><small>One chest per day. Playing matches earns the free open.</small></p>`)}else if(r===3){l.set("race",()=>{e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:5}))}),l.set("boss",()=>{e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:6}))}),l.set("weekend",()=>ge(10)),l.set("festival",()=>{e.close(),Tl()});const k=(J,Q,j,Z,pe,de)=>{const me=y(J,Q,j,Z,pe,de);return me.className="redoBtn hotspot",me};k(440,320,176,56,"Play Race Rush","race"),k(976,320,176,56,"Play Boss Battle","boss"),k(444,588,176,56,"Weekend Double Coins","weekend"),k(980,588,176,56,"Starfruit Festival","festival"),w(418,264,220,44,"<span>First snake to 25 wins</span>"),w(954,264,220,44,"<span>Boss length 55 · +300</span>"),w(422,532,220,44,"<span>Sat & Sun · settlement ×2</span>"),w(958,532,220,44,"<span>20 trail levels</span>")}else if(r===5){const k=b=>H.weekly===N&&Number(H["weekly"+b])||0,J=[k("wins"),k("fruit"),k("score"),k("team")],Q=[10,500,1e4,5],j=["Win Matches","Eat Apples","Match Score","Team Battles"],Z=[10,500,200,8];let pe=0;const de=J.map((b,P)=>{const D=P===0||P===3,B="5:"+P,O=H[B]===N,R=b>=Q[P]&&!O;return pe+=Math.min(1,b/Q[P]),R&&l.set("wk"+P,()=>{H[B]!==N&&(H[B]=N,D?z(0,Z[P]):z(Z[P]))}),`<article><div><span>${j[P]} · ${Z[P]} ${D?"gems":"coins"}</span><small>${ie(b)} / ${ie(Q[P])}</small><progress max="${Q[P]}" value="${Math.min(b,Q[P])}"></progress></div><button data-act="wk${P}" ${R?"":"disabled"}>${O?"✓ Claimed":R?"Claim":"Locked"}</button></article>`}).join(""),me=Math.floor(pe*25),Ue=[20,40,60,80].map(b=>{const P="milestone"+b,D=H[P]===N,B=me>=b&&!D;return B&&l.set("mile"+b,()=>{H[P]!==N&&(H[P]=N,H.keys=String((Number(H.keys)||0)+1))}),`<button data-act="mile${b}" ${B?"":"disabled"}>${b}% Key${D?" ✓":""}</button>`}).join(" ");ke(448,116,808,608,`<p><b>Weekly Quests</b> · Week progress ${me}%</p>${de}<p><b>Weekly Chest</b> — reach milestones to earn keys:</p><p>${Ue}</p>`)}else if(r===6){const k=`${_e.getFullYear()}-${_e.getMonth()+1}`;H.passMonth!==k&&(H.passMonth=k,H.passPremium="");const J=Math.min(30,g.wins+Object.keys(H).filter(pe=>pe.startsWith("4:")).length+ct*2),Q=H.passPremium==="1",j=pe=>pe%10===0?{coins:300,gems:15}:pe%5===0?{coins:0,gems:10}:{coins:80+pe*10,gems:0};Q||l.set("passbuy",()=>{g.gems>=300?(g.gems-=300,H.passPremium="1"):Ut({message:"Premium Season costs 300 gems."})});const Z=Array.from({length:30},(pe,de)=>de+1).map(pe=>{const de=j(pe),me=`${de.coins?de.coins+" coins":""}${de.coins&&de.gems?" + ":""}${de.gems?de.gems+" gems":""}`,Ue=H["pass:"+pe]===k,b=!Ue&&J>=pe;if(b){const P=de;l.set("pass"+pe,()=>{H["pass:"+pe]=k;const D=Q?2:1;g.coins+=P.coins*D,g.earned+=P.coins*D,g.gems+=P.gems*D})}return`<div class="tier ${Ue?"done":b?"ready":""}"><b>Tier ${pe}</b><small>${me}${Q?" ×2":""}</small>${Ue?"<span>✓ Claimed</span>":b?`<button data-act="pass${pe}">Claim</button>`:`<span>${J}/${pe} pts</span>`}</div>`}).join("");if(ke(84,282,1216,308,`<p><b>Season Rewards</b> · Season points ${J}/30 · ${Q?"Premium active — every reward doubled":"Free track — Premium doubles every tier"}</p><div class="tierGrid">${Z}</div>`),Q)w(1032,598,272,92,"<span>Premium Active ✓</span>");else{const pe=y(1032,598,272,92,"Upgrade to Premium · 300 gems","passbuy");pe.className="redoBtn gold"}}else if(r===7)ke(548,140,720,564,kr()),w(168,604,248,72,`<span>${ea().size} / 21 unlocked</span>`);else if(r===8||r===31||r===32){const k=[...g.history].sort((J,Q)=>Q.score-J.score).slice(0,5);ke(564,136,676,556,`<article><span>Best score</span><b>${ie(g.best)}</b></article><article><span>Wins</span><b>${ie(g.wins)} / ${ie(g.runs)} runs</b></article><article><span>Level</span><b>Lv.${g.level}</b></article>`+(k.length?k.map((J,Q)=>`<article><span>#${Q+1} ${yn[J.mode]}</span><small>${new Date(J.at).toLocaleDateString("en-US")}</small><b>${ie(J.score)}</b></article>`).join(""):"<article>No matches yet — finish a run and your results will appear here.</article>")+'<p>Online rankings are not connected in this local version. This is your own record, saved in this browser.</p><button data-page="36">All local matches</button>'),w(176,620,272,56,`<span>You · Best ${ie(g.best)}</span>`)}else if(r===9){w(1e3,32,292,52,`<span>🪙 ${ie(g.coins)} · 💎 ${ie(g.gems)}</span>`);const k=xo.map((J,Q)=>{const j=!!(g.queued&1<<Q);return`<article><span>${pd[Q]} ${J.name}</span><small>${J.effect}</small><b>${Ir(Q)}</b><button data-order="${Q}" ${j?"disabled":""}>${j?"Ready":"Buy"}</button></article>`}).join("");ke(96,244,1200,472,`<div class="shopGrid">${k}</div><p><button data-skins type="button">Skin Shop</button> <small>Boosts take effect in your next normal match.</small></p>`)}else if(r===10)w(150,452,390,84,"<span>Play to earn · Free</span>"),ke(608,140,676,588,'<p>Coins and gems are earned by playing — nothing is charged in this local version.</p><article><span>Play matches</span><small>+2 coins per candy · +10 per KO</small></article><article><span>Win a timed match</span><small>+5 bonus gems</small></article><article><span>Level up</span><small>+50 coins per level</small></article><article><span>Daily Gift (Inbox)</span><small>100 coins + 3 seeds, once a day</small><button data-page="12">Open Inbox</button></article><p><button data-page="4">Daily Quests</button> <button data-page="0">7-Day Check-In</button></p>');else if(r===11){const k=(me,Ue)=>{try{return localStorage.getItem("bloom:"+me)??Ue}catch{return Ue}},J=k("sound","on")!=="off",Q=k("music","on")!=="off",j=k("buzz","off")==="on",Z=H.vis||"Friends";l.set("tgSound",()=>{const me=k("sound","on")!=="off";try{localStorage.setItem("bloom:sound",me?"off":"on")}catch{}Co(!me)}),l.set("tgMusic",()=>{const me=k("music","on")!=="off";try{localStorage.setItem("bloom:music",me?"off":"on")}catch{}Ao(!me)}),l.set("tgBuzz",()=>{const me=k("buzz","off")==="on";try{localStorage.setItem("bloom:buzz",me?"off":"on")}catch{}me||navigator.vibrate?.(40)}),l.set("tgVis",()=>{H.vis=Z==="Friends"?"Everyone":"Friends"}),l.set("link",()=>{Ut({message:`Local account

You are playing as a local guest. Your name, coins, skins and records are saved only in this browser — there is no server sign-in in this version.`})}),l.set("savename",()=>{const Ue=e.querySelector("#acctName")?.value.trim().slice(0,20);Ue&&(g.name=Ue)}),l.set("logout",()=>{Ut({message:`Local guest mode

Progress is saved in this browser. Clearing site data will delete it — there is no cloud account to sign out of.`})});const de=ke(160,172,496,492,`<b>Player Profile</b><label for="acctName">Name</label><input id="acctName" maxlength="20"><p>ID: ${g.playerId}<br>Level ${g.level} · ${g.xpStatus}</p><p><button data-page="66">Link Account</button><button data-page="42">Settings+</button><button data-page="37">Legal Center</button></p><p><small>Local save only — your progress lives in this browser.</small></p>`).querySelector("#acctName");de&&(de.value=g.name),ke(688,172,552,492,`<div class="tglRow"><span>Sound</span><button type="button" class="tgl ${J?"on":""}" data-act="tgSound" aria-pressed="${J}" aria-label="Sound toggle"><i></i></button></div><div class="tglRow"><span>Music</span><button type="button" class="tgl ${Q?"on":""}" data-act="tgMusic" aria-pressed="${Q}" aria-label="Music toggle"><i></i></button></div><div class="tglRow"><span>Vibration</span><button type="button" class="tgl ${j?"on":""}" data-act="tgBuzz" aria-pressed="${j}" aria-label="Vibration toggle"><i></i></button></div><div class="tglRow"><span>Profile Visibility</span><button type="button" class="visBtn" data-act="tgVis" aria-label="Profile visibility">${Z}</button></div><p><small>Friends = only people you share this browser with. Everyone = same in this local version.</small></p>`),y(444,688,224,60,"Save","savename"),y(692,688,180,60,"Log Out","logout")}e.replaceChildren(Se);return}const Oe=ce=>ce.toLocaleString("en-US");if([8,31,32].includes(r)){const ce=[...g.history].sort((Se,Fe)=>Fe.score-Se.score).slice(0,5);Re=`<p>Online rankings are not connected in this local version. This is your own record, saved in this browser.</p><article><span>Best score</span><b>${Oe(g.best)}</b></article><article><span>Wins</span><b>${Oe(g.wins)} / ${Oe(g.runs)} runs</b></article><article><span>Level</span><b>Lv.${g.level}</b></article>`+(ce.length?ce.map((Se,Fe)=>`<article>#${Fe+1} ${yn[Se.mode]}<small>${new Date(Se.at).toLocaleDateString("en-US")}</small><b>${Oe(Se.score)}</b></article>`).join(""):"<article>No matches yet — finish a run and your results will appear here.</article>")+'<button data-page="36">All local matches</button>'}else if(r===33)Re="<article><span>No friends yet</span></article><p>Friend Garden is not connected in this local version — there is nobody to invite, visit or chat with yet.</p><p>Your own garden, coins and records are saved only in this browser.</p>";else if(r===7)Re=kr();else if(r===0){const ce=g.claims.sign||"",Se=$e(-1).toDateString(),Fe=ce===be?Number(g.claims.streak||0):ce===Se?Number(g.claims.streak||0):0,ke=Fe>0&&Fe%7===0?7:Fe%7,w=[{label:"100 coins",coins:100,gems:0,seeds:0},{label:"150 coins",coins:150,gems:0,seeds:0},{label:"5 gems",coins:0,gems:5,seeds:0},{label:"250 coins",coins:250,gems:0,seeds:0},{label:"5 seeds",coins:0,gems:0,seeds:5},{label:"10 gems",coins:0,gems:10,seeds:0},{label:"500 coins + 10 gems",coins:500,gems:10,seeds:0}];if(Re="<p>Check in every day to grow your streak. Missing a day restarts it. Day 7 pays the big prize.</p>"+w.map((y,$)=>`<article><span>Day ${$+1}</span><small>${y.label}</small><b>${$<ke?"✓ Claimed":$===ke?ce===be?"Today ✓":"Next":""}</b></article>`).join(""),ce!==be){const y=w[ke%7];l.set("sign",()=>{const $=ce===Se?Number(g.claims.streak||0)+1:1;g.claims.streak=String($),g.claims.sign=be,g.coins+=y.coins,g.earned+=y.coins,g.gems+=y.gems,g.seeds+=y.seeds}),Re+=`<button data-act="sign">Check In · ${y.label}</button>`}else Re+=`<article><span>Streak ${Number(g.claims.streak||0)} days</span><small>Come back tomorrow</small></article>`}else if(r===6){const ce=`${_e.getFullYear()}-${_e.getMonth()+1}`;g.claims.passMonth!==ce&&(g.claims.passMonth=ce,g.claims.passPremium="");const Se=Math.min(30,g.wins+Object.keys(g.claims).filter(w=>w.startsWith("4:")).length+ct*2),Fe=g.claims.passPremium==="1",ke=w=>w%10===0?{coins:300,gems:15}:w%5===0?{coins:0,gems:10}:{coins:80+w*10,gems:0};Re=`<p>Season points ${Se}/30 · ${Fe?"Premium active — every reward doubled":"Free track — Premium doubles every tier reward"}</p>`,Fe||(l.set("passbuy",()=>{g.gems>=300?(g.gems-=300,g.claims.passPremium="1"):Ut({message:"Premium Season costs 300 gems."})}),Re+='<button data-act="passbuy">Unlock Premium · 300 gems</button>');for(let w=1;w<=30;w++){const y=ke(w),$=`${y.coins?y.coins+" coins":""}${y.coins&&y.gems?" + ":""}${y.gems?y.gems+" gems":""}`;g.claims["pass:"+w]===ce?Re+=`<article><span>Tier ${w}</span><small>${$}${Fe?" + Premium":""}</small><b>✓ Claimed</b></article>`:Se>=w?(l.set("pass"+w,()=>{g.claims["pass:"+w]=ce;const W=Fe?2:1;g.coins+=y.coins*W,g.earned+=y.coins*W,g.gems+=y.gems*W}),Re+=`<article><span>Tier ${w}</span><small>${$}${Fe?" ×2 Premium":""}</small><button data-act="pass${w}">Claim</button></article>`):Re+=`<article><span>Tier ${w}</span><small>${$} · ${Se}/${w} pts</small></article>`}}else if(r===10)Re='<p>Coins and gems in this local version are earned by playing — nothing is charged.</p><article><span>Play matches</span><small>+2 coins per candy · +10 per KO</small></article><article><span>Win a timed match</span><small>+5 bonus gems</small></article><article><span>Level up</span><small>+50 coins per level</small></article><article><span>Daily Gift (Inbox)</span><small>100 coins + 3 seeds, once a day</small><button data-page="12">Open Inbox</button></article><button data-page="4">Daily Quests</button> <button data-page="0">7-Day Check-In</button>';else if(r===36)Re+="Last 30 matches · your local record",Re+=g.history.length?[...g.history].sort((ce,Se)=>Se.score-ce.score).map((ce,Se)=>`<article>#${Se+1} ${yn[ce.mode]}<small>${new Date(ce.at).toLocaleDateString("en-US")}</small><b>${Oe(ce.score)}</b></article>`).join(""):"<article>No matches yet — finish a run and your results will appear here.</article>";else if(r===9){e.replaceChildren(),e.dataset.frame="21",Td(e,21,0),ve&&Ut({message:ve});return}else if(r===12){g.claims.inbox!==be&&l.set("inbox",()=>{g.claims.inbox=be,g.coins+=100,g.earned+=100,g.seeds+=3}),Nv(e,d,f,!l.has("inbox"),ve);return}else{const ce=[27,28,29,34,24,25,35,26,0,0,0,42][r]||0;if(ce){if(Iv(e,ce,l,N,Ge,p,Se=>{p=Se,at()},ve),r===3){const Se=document.createElement("div");Se.className="modeLinks",Se.innerHTML='<button data-act="race" type="button">🏁 Race Mode</button><button data-act="boss" type="button">🐉 Boss Snake</button>',e.append(Se),l.set("race",()=>{e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:5}))}),l.set("boss",()=>{e.close(),document.dispatchEvent(new CustomEvent("playmode",{detail:6}))})}return}Re=`<article><span id="localName"></span><b>Lv.${g.level}</b></article><p>Local save · Your nickname, records, assets and claim history are stored in this browser. Clearing site data will delete your progress.</p><button data-page="8">View Local Rankings</button>`}const Le=t[r]??([8,31,32].includes(r)?"Local Rankings":r===33?"Friend Garden":r===36?"Local Records":r===34?"My Garden":r===35?"Decorate Garden":r===37?"Legal Center":"Garden Benefits"),pt=e.scrollTop;e.innerHTML=`<header><img alt="" src="/player/portrait.webp"><h2 id="clubTitle">${Le}</h2><button data-page="-1">Back</button></header><aside>${g.coins} Coins · ${g.gems} Gems ${r>=0&&r<=6?"<time></time>":""}</aside><output role="status"></output>${Re}`,e.querySelector("output").textContent=ve;{const ce=e.querySelector("#localName");ce&&(ce.textContent=g.name)}e.scrollTop=pt}const rt=[8,31,32];let fe=!1;function ge(ve,_e=!1){if(fe=_e,Es(),ve===4){fd();return}ve===12&&(d=f=0),st(),r=ve,e.scrollTop=0,at(),e.open||e.showModal(),st()}document.getElementById("rewards").onclick=()=>ge(-1),document.getElementById("shop").onclick=()=>{document.querySelector("#hub").close(),ge(9)},document.addEventListener("click",ve=>{ve.target.closest?.('[data-link="daily"]')&&(ve.stopPropagation(),document.querySelector("#prefs")?.close(),fd())},!0),e.addEventListener("store",ve=>ge(ve.detail)),e.onclick=async ve=>{const _e=ve.target.closest("button");if(!_e||_e.disabled||!e.contains(_e))return;if(_e.dataset.category||_e.dataset.mail)return _e.dataset.category&&(d=Number(_e.dataset.category)),f=Number(_e.dataset.mail??d),at(),e.querySelector(`#${_e.id}`)?.focus();if(_e.dataset.act==="place"){if(v<0){Ut({message:"No decoration selected yet — clear a trail chapter to unlock your first decoration."});return}const Ge=_e.getBoundingClientRect(),Re=Math.round(Math.max(4,Math.min(96,(ve.clientX-Ge.left)/Ge.width*100))*10)/10,Oe=Math.round(Math.max(6,Math.min(94,(ve.clientY-Ge.top)/Ge.height*100))*10)/10,Le=Te();Le.placed[v]={x:Re,y:Oe},Ne(Le),at(`${qn[v].label} placed in your garden 🎨`);return}if(_e.hasAttribute("data-skins"))return e.close(),Yn(7);if(_e.dataset.order){const Ge=Number(_e.dataset.order),Re=xo[Ge];if(!Re||g.queued&1<<Ge)return;if(g[Re.currency]<Re.price){Ut({message:`Insufficient balance. Needs ${Ir(Ge)}`});return}return await sr({title:Re.name,icon:pd[Ge],price:Ir(Ge),message:`${Re.effect}. Takes effect in your next normal match; levels do not consume it.`,confirmLabel:"Buy"})?(at(g.order(Ge)?"Ready. Takes effect in your next normal match":"Purchase failed. Nothing was charged"),i()):void 0}if(_e.dataset.page){const Ge=Number(_e.dataset.page);return Ge===-1&&fe?ge(6):Ge===-2?e.close():ge(Ge,rt.includes(Ge)&&(r===6||fe))}if(Date.now()>=o)return ge(r);const be=l.get(_e.dataset.act);if(!be)return;const $e=JSON.stringify(g),et=be(),N=g.commit($e);Es(),i(),at(N?typeof et=="string"&&et?et:r===12?"Claimed 100 coins and 3 seeds":`Rewards received · ${g.xpStatus}`:"Save failed. Please try again"),st()}}const ye=i=>document.getElementById(i),Pt=ye("panel"),vi=ye("reward"),xi=ye("joy"),$i=ye("scene"),cu=Array.from(document.querySelectorAll("#skills button")),Xn=ye("map").getContext("2d");function ha(i){try{return localStorage.getItem("bloom:"+i)}catch{return null}}function Vv(){try{return new Cv}catch(i){throw ye("boot").textContent="Enable WebGL 2 and hardware acceleration, then reload.",i}}const qt=Vv(),oa=new Set;let Je="home",rn=!1,ae=new js,pr=performance.now(),Qa=0,Xt=ha("sound")!=="off",Ni,Oi=-1,Zn=null,di=null,_n=0,md=0,yo=0,bo=pr,Ke=0,er=0,mr=!1,gr=0,vr=3,Yt=ha("music")!=="off",bs=ha("buzz")==="on";const du=()=>ae.goal?yd(ae.levelIndex):Ed(Ke,ae.seed),la=()=>Ke===1||Ke===2,sn=()=>ae.team?xr(ae)[0]:ae.player.score,uu=30,hu=()=>Ke===3&&ae.time>=uu,xl=()=>Ke===0&&!ae.goal&&sn()>=Md;function fa(){for(const[i,e,t]of[["sfx","Sound",Xt],["music","Music",Yt],["buzz","Vibration",bs]])ye(i).textContent=e+": "+(t?"On":"Off"),ye(i).setAttribute("aria-pressed",String(t));try{localStorage.setItem("bloom:music",Yt?"on":"off"),localStorage.setItem("bloom:buzz",bs?"on":"off")}catch{}Ao(Yt),Co(Xt)}ye("sfx").onclick=()=>{Xt=!Xt,Yl(),fa(),Xt&&(Wi(),On(660))};ye("music").onclick=()=>{Yt=!Yt,fa(),Yt&&(Wi(),On(523,!0))};ye("buzz").onclick=()=>{bs=!bs,fa(),bs&&navigator.vibrate?.(40)};function Ar(){if(sn()>_n){_n=sn();try{localStorage.setItem(du(),String(_n))}catch{}}}function Wi(){try{Ni??=new AudioContext,Ni.resume()}catch{}}addEventListener("pointerdown",()=>Wi());function On(i,e=!1){if((e?!Yt:!Xt)||!Ni)return;const t=Ni.createOscillator(),n=Ni.createGain(),s=Ni.currentTime;t.frequency.value=i,t.frequency.exponentialRampToValueAtTime(i*1.4,s+.1),n.gain.value=.037,n.gain.exponentialRampToValueAtTime(1e-4,s+.14),t.connect(n).connect(Ni.destination),t.start(),t.stop(s+.15)}function Cr(){oa.clear(),Zn=di=null,Oi=-1,xi.firstElementChild.style.transform="",Qa=0,pr=performance.now()}function fu(){Cr(),qt.particles.length=0;let i="meadow";if(Ke>=100){const e=xt[Ke-100]??xt[0];ae=new js(e.seed,{size:e.size,grove:wl(e.seed,e.size,e.trees),speed:e.speed,portals:e.portals,movers:e.movers,ice:e.ice}),ae.levelIndex=Ke-100,i=e.theme}else Ke===5?ae=new js(void 0,{race:25}):Ke===6?ae=new js(void 0,{boss:!0}):ae=new js(rn?Cl():void 0);ae.team=Ke===2,qt.setWorld(ki,i),mr=!1,Ju(),vr=3,_n=0;try{_n=Number(localStorage.getItem(du()))||0}catch{}qt.zoom=1,qt.cx=qt.cz=0}function pa(){mu(),_i(),Ar(),Pt.close(),Je="home",Ke=rn?4:0,fu(),ye("play").hidden=!0,ye("home").hidden=!1,ye("classic").hidden=!rn,ye("daily").hidden=rn,ye("home").classList.toggle("challenge",rn),ye("start").textContent=rn?"PLAY DAILY":"PLAY",ye("desc").textContent=rn?Uu[ae.mod]:"Explore the forest · 8 rivals",ye("best").textContent=(rn?"Daily":"Personal")+" best  ★ "+_n,Es(),rr("home")}function Ls(i=Ke){mu(),_i(),Ar(),vi.open&&vi.close(),Ke=i,rn=Ke===4,fu(),rr(Ke>=100?xt[Ke-100]?.theme??"meadow":Ke===5||Ke===1?"race":Ke===6?"boss":"meadow");const e=ae.goal?0:g.queued;e&&(g.queued=e&Eu,g.save()?ae.applyPack(e):g.queued=e),er=_n,Pt.close(),Je="run",ye("play").hidden=!1,ye("home").hidden=!0,Wi(),On(520),yr()}function Bi(){Cr(),Ar();const i=Je==="home",e=Je==="end";ye("title").textContent=i?"How to Play":e?"Game Over":"Paused",ye("info").textContent=i?`Steer with the mouse, WASD, arrow keys or the joystick.
Eat candy to evolve. Grab orbs or chests for powers.
1 Magnet · 2 Shield · Space Dash
Press E to attack with Fire or Ice.
Dash or shield to ram rivals. Otherwise, steer clear!
Scroll to zoom · Esc to pause`:`Score: ${ae.player.score}  Best: ${_n}
Candy: ${ae.player.eaten}  KOs: ${ae.kills}  Best combo: ${ae.maxCombo}
${_d[ae.player.level]} · ${Math.floor(ae.time)}s`,ye("again").hidden=i,ye("resume").hidden=Je!=="pause";const t=Je==="revive";Pt.className=Je,Pt.classList.toggle("endless",Ke===3),ye("switches").hidden=Je!=="pause",ye("finishRun").hidden=Je!=="pause",fa(),ye("record").hidden=!e||sn()<=er,ye("back").hidden=t,ye("again").hidden=i||t,ye("again").textContent=e?"Play Again":"Restart";for(const s of["revive","giveup","countdown"])ye(s).hidden=!t;if(t)ye("title").textContent="Revive?",ye("info").textContent="Revive for 100 gems",ye("countdown").textContent="",gr=performance.now()+5e3;else if(!i){const[s,a,r]=xr(ae),o=e&&!ae.goal?ps:void 0,c=o==="WIN";Pt.classList.toggle("won",e&&c),ye("title").textContent=e?c?"Victory!":ae.team?"Team Results":Ke===0&&o==="LOSS"?"Defeat":"Run Complete":"Paused",ye("info").textContent=`${yn[Ke]} · ${Math.floor(ae.time)}s
${ae.team?"Team ":""}Score: ${sn()}   Best: ${_n}
Candy: ${ae.player.eaten}   KOs: ${ae.kills}   Combo: ${ae.maxCombo}`+(ae.team?`
Mint ${s} · Rose ${a} · Sky ${r}`:"")}if(e&&ae.goal){const s=ae.levelIndex===xt.length-1;ye("title").textContent=ae.cleared?s?"Trail Complete!":"Level Clear!":"Level Failed",ye("info").textContent=`${ae.goal.name} · ${ae.player.eaten}/${ae.goal.candy} candy in ${ae.goal.seconds}s
Score: ${sn()}   Best: ${_n}`,ye("again").textContent=ae.cleared?s?"Replay":"Next Level":"Retry"}if(Pt.classList.contains("won"))ye("info").replaceChildren(),[sn(),_n,ae.player.eaten,g.coins].forEach((s,a)=>{const r=document.createElement("span");ta(r,s.toLocaleString("en-US"),["12,350","12,350","42","580"][a]),r.style.setProperty("--chars",String(r.textContent.length||1)),ye("info").append(r)}),Pt.classList.toggle("noRecord",sn()<=er),Pt.setAttribute("aria-label",`Victory! Three stars. ${sn()>er?"New record!":""} Score ${sn()}, best ${_n}, apples ${ae.player.eaten}, coins ${g.coins}`);else if(Je==="pause"){const s=sn().toLocaleString("en-US"),a=ye("info");a.replaceChildren();const r={1:[746,13],",":[759,7],2:[766,16],5:[782,15],0:[797,19]};let o=0;for(const c of s){const l=document.createElement("span"),[d,f]=r[c]??[0,16];o+=f,l.style.setProperty("--w",String(f)),d?l.style.setProperty("--x",String(d)):l.textContent=c,a.append(l)}a.style.setProperty("--scale",String(Math.min(1,70/o))),Pt.setAttribute("aria-label",`Paused. Current Score: ${s}`)}else Pt.removeAttribute("aria-label");Pt.open||Pt.showModal(),Je==="pause"&&ye("resume").focus({preventScroll:!0}),e&&(ye("again").focus(),On(784));const n=t?ye("revive"):Je==="pause"?ye("resume"):Pt.classList.contains("won")?ye("again"):null;n&&document.activeElement===n&&(Pt.classList.add("initialFocus"),n.addEventListener("blur",()=>Pt.classList.remove("initialFocus"),{once:!0}))}function ma(){Je==="run"?(Je="pause",Bi()):Je==="pause"&&(Pt.close(),Je="run",Cr())}const Wv=ku(Ls);Hv(_i);document.addEventListener("playmode",i=>Ls(i.detail));ye("start").onclick=()=>{if(rn)return Ls(4);Wv(),Nu(ye("choices"),i=>{ye("hub").close(),Ls(100+i)})};let Sl=!0;ye("again").onclick=()=>Ls(Sl&&ae.cleared&&xt[ae.levelIndex+1]?Ke+1:Ke);let ps;function qv(i){ye("rewardTitle").textContent=i.saved?"Rewards Received":"Rewards",ye("rewardNote").textContent=i.saved?"Added to your account"+(i.levelUp?` · Lv.${g.level}`:""):i.note;const e=ye("rewardList");e.replaceChildren();const t=i.saved?[["Coins",`+${i.coins}`],["Gems",`+${i.gems}`],["XP",`+${i.xp}`]]:[["Rewards",i.note]];i.saved&&i.levelUp&&t.push([`Level ${g.level} bonus`,`+${i.levelUp*50} coins`]);for(const[n,s]of t){const a=document.createElement("div"),r=document.createElement("span");r.textContent=n;const o=document.createElement("b");o.textContent=s,a.append(r,o),e.append(a)}vi.setAttribute("aria-label",`Rewards received. Coins +${i.coins}, gems +${i.gems}, XP +${i.xp}`+(i.levelUp?`, level ${g.level}`:"")+". Claim rewards to continue."),vi.open||(vi.showModal(),ye("claimRewards").focus({preventScroll:!0}))}ye("claimRewards").onclick=()=>{vi.open&&(vi.close(),Bi())};vi.oncancel=i=>i.preventDefault();function pu(i,e){return g.settle({at:Date.now(),mode:Ke,score:sn(),candy:ae.player.eaten,kills:ae.kills,combo:ae.maxCombo,seconds:Math.floor(ae.time),win:i,result:e},ae.pack,ae.player.count)}function mu(){if(Je!=="pause"||!hu())return;const i=pu(!1,"DONE");i.saved||Ut({message:i.note})}function hi(){if(Je==="end"||Je==="home")return;if(ps=void 0,Je==="pause"&&!hu()){if(Je="end",Bi(),ye("title").textContent="Run ended · No rewards",Ke===3&&(ye("info").textContent+=`
Play ${uu}s to earn rewards`),Ke===0&&!ae.goal){const a=JSON.stringify(g);g.recordMatch({at:Date.now(),mode:Ke,score:sn(),candy:ae.player.eaten,kills:ae.kills,combo:ae.maxCombo,seconds:Math.floor(ae.time),win:!1,result:"DONE"}),g.commit(a)||(ye("info").textContent+=`
Save failed. Record not saved.`)}return}if(ae.goal){const a=ae.cleared&&ae.goal?Math.min(3,1+(ae.goal.seconds-ae.time>=ae.goal.seconds*.25?1:0)+(ae.maxCombo>=15?1:0)):0,r=ae.cleared?Ru(ae.levelIndex,a):"";Sl=r!==null,Je="end",Bi(),r&&(ye("info").textContent+=`
`+r+(a>1?" · "+"★".repeat(a):"")),Ro(ae.cleared?a>=3?"clear3":"clear":"over"),rr(null),Sl||(ye("info").textContent+=`
Save failed. Please try again.`,ye("again").textContent="Retry"),_i(),Es();return}const[i,e,t]=xr(ae),n=xl()||ae.bossDown||ae.raceOver&&ae.raceWon||la()&&ae.time>=59.999&&ae.life>0&&(!ae.team||i>Math.max(e,t));Je="end",ps=n?"WIN":la()||Ke===0&&!ae.life||Ke===5&&ae.raceOver&&!ae.raceWon?"LOSS":"DONE";const s=pu(n,ps);Ro(n?"clear":ps==="LOSS"?"over":"reward"),rr(null),ps==="WIN"?qv(s):(Bi(),ye("info").textContent+=`
`+s.note),n&&Ke===5&&(g.claims.race="1"),n&&Ke===6&&(g.claims.boss="1"),n&&(Ke===5||Ke===6)&&g.save(),_i(),Es()}ye("giveup").onclick=hi;ye("finishRun").onclick=hi;ye("revive").onclick=async()=>{if(!(Je!=="revive"||mr)){if(performance.now()>=gr){hi();return}if(g.gems<100){Ut({message:"Not enough gems. Revive costs 100 gems."});return}if(await sr({message:"Spend 100 gems to revive? The countdown keeps running.",icon:"💎",price:"100 Gems",confirmLabel:"Revive"})){if(performance.now()>=gr)return hi();if(g.gems-=100,!g.save()){g.gems+=100,Ut({message:"Save failed. No gems were deducted."});return}mr=!0,ae.life=vr=1,ae.hit=0,ae.player.safe=5,ae.say("Revived · Shield 5s"),Pt.close(),Cr(),Je="run",yr(),On(880)}}};ye("help").onclick=Bi;ye("pause").onclick=ye("resume").onclick=ma;ye("back").onclick=pa;ye("classic").onclick=()=>{rn=!1,pa()};ye("daily").onclick=()=>{rn=!0,pa()};const Rr=ye("prefs"),Pr=["Low","Medium","High"];let xs=Pr.find(i=>i===ha("art"))??"Medium",fi=ha("controls")==="swipe"?"swipe":"joystick";function Yl(){ye("audio").setAttribute("aria-pressed",String(Yt)),ye("sfxToggle").setAttribute("aria-pressed",String(Xt)),document.querySelectorAll(".quality").forEach(i=>{const e=Pr.indexOf(xs);i.setAttribute("aria-pressed",String(Number(i.dataset.q)===e))}),ye("ctlJoystick").setAttribute("aria-pressed",String(fi==="joystick")),ye("ctlSwipe").setAttribute("aria-pressed",String(fi==="swipe")),ye("play").classList.toggle("swipe",fi==="swipe"),qt.setQuality(xs);try{localStorage.setItem("bloom:sound",Xt?"on":"off"),localStorage.setItem("bloom:art",xs),localStorage.setItem("bloom:controls",fi)}catch{}}let Ss=Xt,Ms=Yt,Lr=xs,Ds=fi;function Fs(){ye("audio").setAttribute("aria-pressed",String(Ms)),ye("sfxToggle").setAttribute("aria-pressed",String(Ss)),document.querySelectorAll(".quality").forEach(i=>{const e=Pr.indexOf(Lr);i.setAttribute("aria-pressed",String(Number(i.dataset.q)===e))}),ye("ctlJoystick").setAttribute("aria-pressed",String(Ds==="joystick")),ye("ctlSwipe").setAttribute("aria-pressed",String(Ds==="swipe"))}ye("settings").onclick=()=>{Ss=Xt,Ms=Yt,Lr=xs,Ds=fi,Fs(),Rr.showModal()};ye("audio").onclick=()=>{if(Ms=!Ms,Fs(),Ms){Wi();const i=Yt;Yt=!0,On(523,!0),Yt=i}};ye("sfxToggle").onclick=()=>{if(Ss=!Ss,Fs(),Ss){Wi();const i=Xt;Xt=!0,On(660),Xt=i}};document.querySelectorAll(".quality").forEach(i=>{i.onclick=()=>{Lr=Pr[Number(i.dataset.q)],Fs()}});ye("ctlJoystick").onclick=()=>{Ds="joystick",Fs()};ye("ctlSwipe").onclick=()=>{Ds="swipe",Fs()};ye("done").onclick=()=>{Xt=Ss,Yt=Ms,xs=Lr,fi=Ds,Yl(),fa(),Wi(),Yt?On(523,!0):Xt&&On(660),Rr.close()};ye("prefsBack").onclick=()=>Rr.close();ye("accountManage").onclick=()=>{Rr.close(),ye("account").click()};try{Yl()}catch{}Pt.oncancel=i=>{i.preventDefault(),Je==="home"?Pt.close():ma()};cu.forEach((i,e)=>i.onclick=()=>{Je==="run"&&ae.skill(e)});addEventListener("keydown",i=>{const e=i.key.toLowerCase();if(document.querySelector("dialog[open]:not(#panel)"))return;if((e==="p"||e==="escape")&&!i.repeat){i.preventDefault(),ma();return}if(Je!=="run")return;(e===" "||e.startsWith("arrow"))&&i.preventDefault(),oa.add(e),(["w","a","s","d"].includes(e)||e.startsWith("arrow"))&&(Zn=null);const t=["1","2"," ","e"].indexOf(e);t>=0&&!i.repeat&&ae.skill(t)});addEventListener("keyup",i=>oa.delete(i.key.toLowerCase()));addEventListener("blur",()=>{Je==="run"&&ma()});document.addEventListener("visibilitychange",()=>{document.hidden&&Je==="run"?ma():Je==="home"&&rn&&ae.seed!==Cl()&&pa()});const _r=.73;$i.onpointerdown=$i.onpointermove=i=>{if(fi==="swipe"&&i.pointerType!=="mouse"){if(Je!=="run")return;if(i.type==="pointerdown")Zn=null,di={id:i.pointerId,x:i.clientX,y:i.clientY};else if(di?.id===i.pointerId){const e=i.clientX-di.x,t=i.clientY-di.y;if(Math.hypot(e,t)<24)return;ae.player.goal=Math.atan2(t/_r,e),di={id:i.pointerId,x:i.clientX,y:i.clientY}}return}Je==="run"&&Oi<0&&(i.pointerType==="mouse"||i.buttons)&&(Zn=[i.clientX,i.clientY])};$i.onpointerup=$i.onpointercancel=i=>{di?.id===i.pointerId&&(di=null),i.pointerType!=="mouse"&&(Zn=null)};$i.onwheel=i=>{Je==="run"&&(qt.zoom=Math.min(1.7,Math.max(.72,qt.zoom+.08*Math.sign(i.deltaY))))};function gu(i){if(i.pointerId!==Oi)return;const e=xi.getBoundingClientRect(),t=i.clientX-e.x-e.width/2,n=i.clientY-e.y-e.height/2,s=Math.hypot(t,n),a=Math.min(1,e.width*.26/(s||1));xi.firstElementChild.style.transform=`translate(${t*a}px,${n*a}px)`,s>5&&(ae.player.goal=Math.atan2(n/_r,t))}xi.onpointerdown=i=>{Oi===-1&&(Oi=i.pointerId,xi.setPointerCapture(Oi),Zn=null,gu(i))};xi.onpointermove=gu;xi.onlostpointercapture=()=>{Oi=-1,xi.firstElementChild.style.transform=""};function Xv(){const i=ae.player,e=(s,a)=>Number(oa.has(s)||oa.has("arrow"+a)),t=e("d","right")-e("a","left"),n=e("s","down")-e("w","up");if(t||n)i.goal=Math.atan2(n/_r,t);else if(Zn){const s=(Zn[0]-innerWidth/2)/qt.scale+qt.cx-i.x,a=((Zn[1]-innerHeight/2)/qt.scale+i.radius*.68)/_r+qt.cz-i.z;Math.hypot(s,a)>.2&&(i.goal=Math.atan2(a,s))}}function ta(i,e,t){i.setAttribute("aria-label",e),i.textContent=e===t?"":e,i.style.setProperty("--chars",String(e.length))}function yr(){Ar();const i=ae.player;ta(ye("match"),ae.goal?`L${ae.levelIndex+1} · ${Math.max(0,Math.ceil(ae.goal.seconds-1e-8-ae.time))}s`:yn[Ke]+(la()?` · ${Math.max(0,Math.ceil(60-ae.time))}s`:""),"Classic Mode"),ta(ye("stats"),Ke===0?`Goal: ${i.score}/${Md}`:`Score: ${i.score.toLocaleString("en-US")}`,"Score: 1,250"),ae.goal&&(ye("stats").textContent=`Candy ${i.eaten}/${ae.goal.candy}`),ta(ye("battleCoins"),g.coins.toLocaleString("en-US"),"580"),ye("rank").innerHTML="Top 3"+[...ae.snakes].sort((e,t)=>t.score-e.score).slice(0,3).map((e,t)=>`<div>${t+1}. ${Tu[e.id]}<span>${e.score}</span></div>`).join(""),ae.team&&(ye("rank").innerHTML="Team scores"+xr(ae).map((e,t)=>`<div>${["Mint (you)","Rose","Sky"][t]}<span>${e}</span></div>`).join("")),ye("toast").textContent=ae.notice>0?ae.msg:"",ye("status").textContent=[ae.combo>2?`${ae.combo}x combo`:"",ae.power>=0?Al[ae.power]+" "+Math.ceil(ae.left)+"s":"",ae.event>=0?Sd[ae.event]+" "+Math.ceil(ae.timer)+"s":""].filter(Boolean).join(`
`),cu.forEach((e,t)=>{e.hidden=t===3&&![2,3].includes(ae.power),e.disabled=ae.cd[t]>0,e.textContent=["Magnet","Shield","Boost",ae.power===2?"Fireball":"Freeze"][t]+(ae.cd[t]>0?`
`+ae.cd[t].toFixed(1):"")}),Xn.fillStyle="#75c779",Xn.fillRect(0,0,190,190);for(const e of ae.snakes)ae.event===3&&e.id||(Xn.fillStyle=vd[ae.team?[0,1,4][e.id%3]:e.id],Xn.strokeStyle="white",Xn.lineWidth=3,Xn.beginPath(),Xn.arc(95+e.x*3,95+e.z*3,e.id?5:9,0,Math.PI*2),Xn.fill(),Xn.stroke())}function vu(i){const e=Math.min(.1,Math.max(0,(i-pr)/1e3));if(pr=i,Je==="revive"){const t=Math.ceil((gr-performance.now())/1e3);t<=0?hi():ta(ye("countdown"),String(t),"5")}if(Je==="run"){for(Xv(),Qa+=e;Qa>=1/60;){ae.tick(1/60);const t=g.remaining;if(g.tick(1/60),Math.ceil(t)!==Math.ceil(g.remaining)&&(_i(),g.remaining||ae.say("Trial ended · Skin restored")),Qa-=1/60,ae.life<vr&&bs&&navigator.vibrate?.(60),Ke===3&&(ae.life=3),Ke===3&&(ae.speedMul=Math.min(1.8,1+ae.time/240)),vr=ae.life,ae.trailOver||ae.raceOver||ae.bossDown||xl()||!ae.life||la()&&ae.time>=59.999)break}for(const t of ae.effects)t.kind==="eat"?Zu(ae.combo):t.kind==="chest"?eh():t.kind==="power"?t.mine&&Qu():t.kind==="evolve"?th():t.kind==="skill"?nh():t.kind==="portal"?t.mine&&ih():t.kind==="ko"?sh(t.mine):t.kind==="hurt"?ah():On(t.tone);(i>md||!ae.life)&&(yr(),md=i+90),ae.trailOver||ae.raceOver||ae.bossDown||xl()?(yr(),hi()):la()&&ae.time>=59.999?(ae.time=60,hi()):ae.life||(mr?hi():(Je="revive",Bi()))}Je==="run"&&(qt.draw(ae,ae.time,!1,e),yo++,i-bo>=1e3&&($i.dataset.fps=String(Math.round(yo*1e3/(i-bo))),$i.dataset.calls=String(qt.renderer.info.render.calls),yo=0,bo=i)),requestAnimationFrame(vu)}function jv(){$u(()=>Ls(0)),addEventListener("pagehide",()=>g.save()),qt.draw(ae,0,!1,0),pa(),requestAnimationFrame(vu)}export{jv as ready};
