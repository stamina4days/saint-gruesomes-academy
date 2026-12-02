/* Drawn art: portraits, backgrounds, overlays. */
/* ---------- art: portraits (anime cel style) ---------- */
const OL='#140f14';
function porSvg(who){
  const P={
   tamsin:{skin:'#b97a52',sh:'#94593a',hair:'#2b1810',hl:'#5a3626',iris:'#5b3418',cloth:'#6d7f99',cs:'#4f5f78',hairS:'curls',top:'hoodie',kid:1},
   sloane:{skin:'#e2b28c',sh:'#c08a66',hair:'#0f0c12',hl:'#3a3550',iris:'#3a3a48',cloth:'#2f5244',cs:'#1f3a30',hairS:'braid',top:'jacket',kid:1},
   beck:{skin:'#f2cba6',sh:'#d6a27c',hair:'#d2a75c',hl:'#f1d48f',iris:'#3f79c4',cloth:'#e0a722',cs:'#b07f10',hairS:'spiky',top:'hoodie',kid:1,freck:1},
   rafe:{skin:'#e6b88f',sh:'#c38e66',hair:'#1c1512',hl:'#4a3a33',iris:'#5f7d3a',cloth:'#2a3a5c',cs:'#1b2740',hairS:'tousle',top:'jacket',kid:1,freck:1},
   pryce:{skin:'#e9c4a2',sh:'#c99c78',hair:'#c4c0b8',hl:'#eeeae2',iris:'#5a4632',cloth:'#7b5233',cs:'#5c3b22',hairS:'neat',top:'cardigan',old:1},
   dunmore:{skin:'#8a5a3c',sh:'#6b4229',hair:'#191214',hl:'#4a3a40',iris:'#3b2418',cloth:'#33333f',cs:'#22222b',hairS:'bun',top:'blazer'},
   wren:{skin:'#c99467',sh:'#a6714a',hair:'#3b2216',hl:'#6e4630',iris:'#4a2c18',cloth:'#7d1f30',cs:'#5a1421',hairS:'pony',top:'sweat'},
   abernathy:{skin:'#f0d2b8',sh:'#d0a88a',hair:'#f2f2f2',hl:'#ffffff',iris:'#4a5a6a',cloth:'#4e5440',cs:'#373c2c',hairS:'bald',top:'tweed',old:1},
   gorgon:{skin:'#86b895',sh:'#5f9270',hair:'#3c9150',hl:'#7fd08f',iris:'#ffd23f',cloth:'#17161c',cs:'#0b0a0e',hairS:'snakes',top:'blazer',kid:1}
  }[who];
  if(!P)return'';
  let back='',front='',body='',face='',acc='';
  /* body and clothes */
  body+=`<path d="M8 122 Q10 92 34 86 L50 90 L66 86 Q90 92 92 122Z" fill="${P.cloth}" stroke="${OL}" stroke-width="2.2"/>`;
  body+=`<path d="M60 88 L66 86 Q90 92 92 122 L70 122 Q72 100 60 88Z" fill="${P.cs}" opacity=".9"/>`;
  if(P.top==='hoodie')body+=`<path d="M30 88 Q50 104 70 88 Q66 98 50 100 Q34 98 30 88Z" fill="${P.cs}" stroke="${OL}" stroke-width="1.6"/><path d="M44 100 l-1 14 M56 100 l1 14" stroke="#eee" stroke-width="1.6"/><circle cx="43" cy="115" r="1.4" fill="#eee"/><circle cx="57" cy="115" r="1.4" fill="#eee"/>`;
  if(P.top==='jacket')body+=`<path d="M40 88 L50 104 L60 88" fill="#e8e4da" stroke="${OL}" stroke-width="1.5"/><path d="M50 104 V122" stroke="${OL}" stroke-width="1.5"/><path d="M38 88 L46 100 L42 104Z M62 88 L54 100 L58 104Z" fill="${P.cs}" stroke="${OL}" stroke-width="1.2"/>`;
  if(P.top==='cardigan')body+=`<path d="M38 88 L50 112 L62 88" fill="#efe6d2" stroke="${OL}" stroke-width="1.5"/><path d="M50 112 V122" stroke="${OL}" stroke-width="1.5"/>${[114,119].map(y=>`<circle cx="52.5" cy="${y}" r="1.2" fill="#d6b27a"/>`).join('')}`;
  if(P.top==='blazer')body+=`<path d="M40 88 L50 110 L60 88" fill="#f1f1f1" stroke="${OL}" stroke-width="1.5"/><path d="M48 92 L50 108 L52 92Z" fill="${who==='gorgon'?'#7a1f2b':'#7a3cc8'}"/><path d="M36 88 L48 108 L40 112Z M64 88 L52 108 L60 112Z" fill="${P.cs}" stroke="${OL}" stroke-width="1.3"/>`;
  if(P.top==='sweat')body+=`<path d="M38 88 Q50 96 62 88" fill="none" stroke="${P.cs}" stroke-width="4"/><text x="50" y="114" font-family="Anton,Impact,sans-serif" font-size="11" fill="#f1cf6a" text-anchor="middle" letter-spacing="1">UNIV</text>`;
  if(P.top==='tweed')body+=`<path d="M38 88 L50 104 L62 88" fill="#efe9dc" stroke="${OL}" stroke-width="1.4"/><path d="M41 91 L50 96 L41 101Z M59 91 L50 96 L59 101Z" fill="#c4162b" stroke="${OL}" stroke-width="1.2"/><circle cx="50" cy="96" r="1.8" fill="#8c0f1f"/>`;
  if(who==='tamsin'||who==='gorgon')body+=`<g transform="rotate(-14 64 104)"><circle cx="64" cy="104" r="4.6" fill="#d9a93c" stroke="${OL}" stroke-width="1.4"/><circle cx="64" cy="104" r="2" fill="#f4d47a"/></g>`;
  /* neck */
  body+=`<path d="M43 74 L43 90 Q50 94 57 90 L57 74Z" fill="${P.skin}" stroke="${OL}" stroke-width="1.8"/><path d="M43 80 Q50 86 57 80 L57 74 L43 74Z" fill="${P.sh}"/>`;
  /* hair behind */
  switch(P.hairS){
   case'curls':back=[...Array(16)].map((_,i)=>{const a=Math.PI*(0.95+i*0.075);const r=27;return`<circle cx="${50+Math.cos(a)*r}" cy="${46+Math.sin(a)*r*0.95}" r="10" fill="${P.hair}" stroke="${OL}" stroke-width="1.6"/>`}).join('')+`<circle cx="25" cy="64" r="9" fill="${P.hair}" stroke="${OL}" stroke-width="1.6"/><circle cx="75" cy="64" r="9" fill="${P.hair}" stroke="${OL}" stroke-width="1.6"/><circle cx="27" cy="74" r="7" fill="${P.hair}" stroke="${OL}" stroke-width="1.6"/><circle cx="73" cy="74" r="7" fill="${P.hair}" stroke="${OL}" stroke-width="1.6"/>`;break;
   case'braid':back=`<path d="M26 50 Q24 20 50 18 Q76 20 74 50 L76 80 L66 76 L34 76 L24 80Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/>`;break;
   case'pony':back=`<path d="M70 34 Q92 40 86 76 Q84 92 76 100 Q80 80 72 60Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M28 52 Q26 22 50 20 Q74 22 72 52Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/>`;break;
   case'bun':back=`<circle cx="50" cy="18" r="11" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M44 12 q6 -3 12 0" stroke="${P.hl}" stroke-width="1.6" fill="none"/><path d="M28 50 Q27 24 50 22 Q73 24 72 50Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/>`;break;
  }
  /* ears and face */
  face+=`<ellipse cx="29" cy="56" rx="4.5" ry="7" fill="${P.skin}" stroke="${OL}" stroke-width="1.8"/><ellipse cx="71" cy="56" rx="4.5" ry="7" fill="${P.skin}" stroke="${OL}" stroke-width="1.8"/>`;
  const jaw=P.old?'M29 46 Q29 74 42 80 Q50 84 58 80 Q71 74 71 46 Q71 24 50 24 Q29 24 29 46Z':'M29 46 Q29 70 42 79 Q50 84 58 79 Q71 70 71 46 Q71 24 50 24 Q29 24 29 46Z';
  face+=`<path d="${jaw}" fill="${P.skin}" stroke="${OL}" stroke-width="2.2"/>`;
  face+=`<path d="M58 79 Q71 70 71 46 L66 50 Q66 68 56 78Z" fill="${P.sh}" opacity=".55"/>`;
  /* eyes */
  const big=P.kid?1:P.old?0.72:0.85;
  const eye=(cx,flip)=>{const rx=5.2*big,ry=6.2*big;let e=`<ellipse cx="${cx}" cy="54" rx="${rx}" ry="${ry}" fill="#fff" stroke="${OL}" stroke-width="1.2"/>`;
    e+=`<ellipse cx="${cx+(flip?-.6:.6)}" cy="55" rx="${rx*.72}" ry="${ry*.82}" fill="${P.iris}"/>`;
    if(who==='gorgon')e+=`<rect x="${cx-.8}" y="${55-ry*.7}" width="1.6" height="${ry*1.4}" rx=".8" fill="${OL}"/>`;else e+=`<ellipse cx="${cx+(flip?-.6:.6)}" cy="55.5" rx="${rx*.36}" ry="${ry*.44}" fill="${OL}"/>`;
    e+=`<path d="M${cx-rx-1} ${54-ry*.55} Q${cx} ${54-ry-2.2} ${cx+rx+1} ${54-ry*.55}" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    e+=`<circle cx="${cx+(flip?-2:2)}" cy="${52.6}" r="${1.5*big}" fill="#fff"/><circle cx="${cx+(flip?1.4:-1.4)}" cy="${57}" r="${.8*big}" fill="#fff" opacity=".8"/>`;return e};
  face+=eye(41,false)+eye(59,true);
  const browY=P.old?44:45;
  face+=who==='abernathy'?`<path d="M34 ${browY} q7 -5 13 -1 M53 ${browY-1} q6 -4 13 1" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M34 ${browY} q7 -5 13 -1 M53 ${browY-1} q6 -4 13 1" stroke="${OL}" stroke-width=".8" fill="none"/>`
   :`<path d="M35 ${browY} q6 -3 11 -1 M54 ${browY-1} q5 -2 11 1" stroke="${who==='sloane'?OL:P.hair==='#c4c0b8'?'#8a857c':OL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  face+=`<path d="M50 59 L48.5 65 L51 65.6" stroke="${P.sh}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  if(P.kid&&who!=='gorgon')face+=`<ellipse cx="36" cy="64" rx="4" ry="2" fill="#ff7a7a" opacity=".35"/><ellipse cx="64" cy="64" rx="4" ry="2" fill="#ff7a7a" opacity=".35"/>`;
  if(P.freck)face+=`<g fill="#b4643c">${[[36,62],[39,64],[41,61.5],[59,61.5],[61,64],[64,62]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".9"/>`).join('')}</g>`;
  const mouth={beck:'M43 70 Q50 77 57 70 Q50 73 43 70Z',sloane:'M45 71 L55 70.4',dunmore:'M45 71.2 Q50 70 55 71.2',pryce:'M44 71 Q50 73.5 56 71',gorgon:'M44 70 Q50 74 56 70'}[who]||'M44 70.5 Q50 74 56 70.5';
  face+=`<path d="${mouth}" stroke="${OL}" stroke-width="1.8" fill="${who==='beck'?'#7a2b2b':'none'}" stroke-linecap="round"/>`;
  if(P.old)face+=`<path d="M34 61 q3 2 6 1 M60 62 q3 -1 6 -1 M40 76 q-3 -2 -4 -5 M60 76 q3 -2 4 -5" stroke="${P.sh}" stroke-width="1" fill="none"/>`;
  if(who==='abernathy')face+=`<path d="M41 68 Q46 64 50 67 Q54 64 59 68 Q55 70.5 50 69 Q45 70.5 41 68Z" fill="#f4f4f4" stroke="${OL}" stroke-width="1.2"/>`;
  if(who==='gorgon')face+=`<g stroke="#4c7e5b" stroke-width=".9" fill="none">${[[33,63],[37,66],[63,66],[67,63],[35,58],[65,58]].map(p=>`<path d="M${p[0]-2} ${p[1]} q2 -2 4 0"/>`).join('')}</g>`;
  /* front hair */
  switch(P.hairS){
   case'curls':front=[...Array(9)].map((_,i)=>`<circle cx="${31+i*4.8}" cy="${30+Math.abs(4-i)*1.4}" r="7.5" fill="${P.hair}" stroke="${OL}" stroke-width="1.5"/>`).join('')+[0,3,6].map(i=>`<path d="M${28+i*5} ${28} q3 -3 6 0" stroke="${P.hl}" stroke-width="1.6" fill="none"/>`).join('');break;
   case'braid':front=`<path d="M27 52 Q25 22 50 22 Q75 22 73 52 Q70 34 50 30 Q48 36 30 52Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M50 30 Q60 32 70 44 Q64 30 50 26Z" fill="${P.hair}"/><path d="M36 28 q10 -6 22 -2" stroke="${P.hl}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`+[0,1,2,3,4].map(i=>`<ellipse cx="${73-i*1.2}" cy="${80+i*9}" rx="6.4" ry="6" fill="${P.hair}" stroke="${OL}" stroke-width="1.5"/><path d="M${69-i*1.2} ${79+i*9} q4 -3 8 0" stroke="${P.hl}" stroke-width="1.2" fill="none"/>`).join('');break;
   case'spiky':front=`<path d="M26 52 Q22 24 46 18 Q70 16 76 40 L74 52 L70 40 L66 46 L62 34 L56 42 L52 32 L46 42 L42 32 L36 44 L32 36Z" fill="${P.hair}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M38 24 q12 -6 26 2" stroke="${P.hl}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;break;
   case'tousle':front=[...Array(8)].map((_,i)=>`<ellipse cx="${30+i*5.6}" cy="${28+Math.sin(i*1.7)*2.5}" rx="8" ry="7" fill="${P.hair}" stroke="${OL}" stroke-width="1.5" transform="rotate(${i*14-50} ${30+i*5.6} 28)"/>`).join('')+`<path d="M34 40 q4 -6 2 -10 M66 40 q-4 -6 -2 -10" stroke="${P.hair}" stroke-width="5" stroke-linecap="round"/><path d="M38 24 q10 -5 22 0" stroke="${P.hl}" stroke-width="2" fill="none"/>`;break;
   case'neat':front=`<path d="M28 50 Q27 26 50 24 Q73 26 72 50 Q70 36 60 32 Q48 30 38 34 Q31 40 28 50Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M40 30 q10 -4 22 1" stroke="${P.hl}" stroke-width="2" fill="none"/>`;
     acc+=`<path d="M40 86 Q50 98 60 86" stroke="#c9a85a" stroke-width="1" fill="none"/><g stroke="${OL}" stroke-width="1.6" fill="rgba(220,240,255,.45)"><rect x="40" y="96" width="9" height="6" rx="2.5"/><rect x="51" y="96" width="9" height="6" rx="2.5"/><path d="M49 98 h2" fill="none"/></g>`;break;
   case'bun':front=`<path d="M28 50 Q28 27 50 26 Q72 27 72 50 Q66 34 50 32 Q36 34 28 50Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M38 30 q12 -5 24 0" stroke="${P.hl}" stroke-width="1.8" fill="none"/>`;
     acc+=`<g transform="rotate(-24 25 44)"><rect x="23" y="34" width="3.2" height="18" rx="1" fill="#d61f2c" stroke="${OL}" stroke-width="1"/></g><g transform="rotate(24 75 44)"><rect x="73.8" y="34" width="3.2" height="18" rx="1" fill="#2a62d6" stroke="${OL}" stroke-width="1"/></g><g transform="rotate(10 40 50)"><rect x="60" y="2" width="0" height="0"/></g>`;break;
   case'pony':front=`<path d="M28 52 Q27 24 50 22 Q74 24 72 50 Q66 32 50 30 Q40 34 36 44 Q34 36 28 52Z" fill="${P.hair}" stroke="${OL}" stroke-width="2"/><path d="M36 44 Q38 32 54 30 Q44 36 40 46Z" fill="${P.hair}" stroke="${OL}" stroke-width="1.2"/><path d="M42 26 q10 -4 20 0" stroke="${P.hl}" stroke-width="2" fill="none"/>`;break;
   case'bald':front=`<path d="M29 56 Q26 42 31 36 L35 50 Q33 54 31 58Z M71 56 Q74 42 69 36 L65 50 Q67 54 69 58Z" fill="${P.hair}" stroke="${OL}" stroke-width="1.4"/><path d="M40 30 q8 -3 16 0" stroke="#fff" stroke-width="2.2" fill="none" opacity=".7"/>`;
     acc+=`<g transform="translate(78 90) rotate(-30)"><circle r="7" fill="rgba(200,230,255,.5)" stroke="#b8952e" stroke-width="2.4"/><rect x="-1.6" y="7" width="3.2" height="12" fill="#5a3a22"/></g>`;break;
   case'snakes':front=[...Array(11)].map((_,i)=>{const x=27+i*4.6,y=30-Math.sin(i/10*Math.PI)*8;return`<g class="snake"><path d="M${x} ${y+10} q-5 -8 0 -13 q5 -5 0 -12" fill="none" stroke="${OL}" stroke-width="6.6" stroke-linecap="round"/><path d="M${x} ${y+10} q-5 -8 0 -13 q5 -5 0 -12" fill="none" stroke="${P.hair}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x+1} ${y+6} q-3 -5 0 -8" stroke="${P.hl}" stroke-width="1.2" fill="none"/><ellipse cx="${x}" cy="${y-16}" rx="4" ry="3.4" fill="${P.hair}" stroke="${OL}" stroke-width="1.3"/><circle cx="${x+1.3}" cy="${y-17}" r="1" fill="#ffd23f"/><path d="M${x} ${y-12.6} l-.8 2.4 M${x} ${y-12.6} l.8 2.4" stroke="#d22" stroke-width=".6"/></g>`}).join('');break;
  }
  return `<svg viewBox="0 0 100 122" aria-hidden="true">${back}${body}${face}${front}${acc}</svg>`;
}

/* ---------- art: backgrounds (400x300) ---------- */
const DEFS=`<defs>
<radialGradient id="gGlow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<radialGradient id="gVig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#d6eef6" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#d6eef6" stop-opacity=".08"/></linearGradient>
<linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient>
<linearGradient id="gFloorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ea"/><stop offset="1" stop-color="#d9f0f8"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ee"/><stop offset="1" stop-color="#2f86b4"/></linearGradient>
<linearGradient id="gNightWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#26355e"/></linearGradient>
<pattern id="pWood" width="44" height="9" patternUnits="userSpaceOnUse"><rect width="44" height="9" fill="#8c5a32"/><path d="M0 8.5h44M20 0v9" stroke="#6a4024" stroke-width="1"/><path d="M4 4q9 -1.5 13 0M26 3q8 1 14 0" stroke="#a06c40" stroke-width=".8" fill="none"/></pattern>
<pattern id="pCork" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#b98a55"/><circle cx="2" cy="2" r=".9" fill="#9c7040"/><circle cx="6" cy="5" r=".8" fill="#caa06a"/></pattern>
<pattern id="pStone" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#4b4654"/><path d="M0 19.5h40M0 9.5h40M20 0v10M0 10v10M40 10v10" stroke="#35313c" stroke-width="1.2"/></pattern>
</defs>`;
const BOOKC=['#b8432f','#2f6b8f','#d9a521','#4f7f43','#7a3cc8','#c96b2a','#33467a','#e6d6b0','#8c2a3c','#2a7a72','#e07a5f','#5b5f97'];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
/* books on a side wall in one-point perspective. xf = frame edge the wall meets at full scale */
function sideShelves(o){const{vx,vy,xf,xa,xb,ya,yb,rows,seed}=o;const s=x=>(x-vx)/(xf-vx),Y=(y,x)=>vy+(y-vy)*s(x);const dir=xb>xa?1:-1;let out='';
  out+=`<polygon points="${pts([[xa,Y(ya-6,xa)],[xb,Y(ya-6,xb)],[xb,Y(yb+6,xb)],[xa,Y(yb+6,xa)]])}" fill="#5e3b22"/>`;
  const H=(yb-ya)/rows;
  for(let r=0;r<rows;r++){const y0=ya+r*H+3,y1=ya+(r+1)*H-4;
    out+=`<polygon points="${pts([[xa,Y(y0,xa)],[xb,Y(y0,xb)],[xb,Y(y1,xb)],[xa,Y(y1,xa)]])}" fill="#26170e"/>`;
    let x=xa,i=seed+r*11;
    while(true){const sc=s(x);const w=(3.6+(i*7)%4)*sc;const nx=x+dir*w;if(dir*(nx-xb)>0)break;
      const hb=(y1-y0)*(0.66+((i*13)%6)*0.055),yt=y1-hb,c=BOOKC[(i*5)%BOOKC.length];
      out+=`<polygon points="${pts([[x,Y(yt,x)],[nx,Y(yt,nx)],[nx,Y(y1,nx)],[x,Y(y1,x)]])}" fill="${c}"/>`;
      if(i%3===0)out+=`<polygon points="${pts([[x,Y(yt+hb*.18,x)],[nx,Y(yt+hb*.18,nx)],[nx,Y(yt+hb*.26,nx)],[x,Y(yt+hb*.26,x)]])}" fill="#f2e3b6" opacity=".75"/>`;
      x=nx+dir*0.5*sc;i++;if(i%17===0)x+=dir*6*sc}
    out+=`<polygon points="${pts([[xa,Y(y1,xa)],[xb,Y(y1,xb)],[xb,Y(y1+5,xb)],[xa,Y(y1+5,xa)]])}" fill="#9a6a3c"/><polygon points="${pts([[xa,Y(y1+5,xa)],[xb,Y(y1+5,xb)],[xb,Y(y1+7,xb)],[xa,Y(y1+7,xa)]])}" fill="#3a2414"/>`}
  out+=`<polygon points="${pts([[xa,Y(ya-6,xa)],[xa+dir*5*s(xa),Y(ya-6,xa)],[xa+dir*5*s(xa),Y(yb+6,xa)],[xa,Y(yb+6,xa)]])}" fill="#7a5130"/>`;
  return out}
/* books facing the camera */
function frontShelf(x,y,w,h,rows,seed,lean){let out=`<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" fill="#5e3b22"/>`;const H=h/rows;
  for(let r=0;r<rows;r++){const y0=y+r*H+2,y1=y+(r+1)*H-3;out+=`<rect x="${x}" y="${y0}" width="${w}" height="${y1-y0}" fill="#26170e"/>`;let cx=x+1,i=seed+r*9;
    while(true){const bw=4+(i*7)%5;if(cx+bw>x+w-1)break;const bh=(y1-y0)*(0.64+((i*11)%6)*0.06);out+=`<rect x="${cx}" y="${y1-bh}" width="${bw}" height="${bh}" fill="${BOOKC[(i*7)%BOOKC.length]}"/>`;if(i%3===1)out+=`<rect x="${cx}" y="${y1-bh*.8}" width="${bw}" height="${bh*.08}" fill="#f2e3b6" opacity=".7"/>`;cx+=bw+.6;i++;if(lean&&i%13===0){out+=`<rect x="${cx+2}" y="${y1-bh*.9}" width="5" height="${bh*.9}" fill="${BOOKC[i%12]}" transform="rotate(18 ${cx+2} ${y1})"/>`;cx+=10}}
    out+=`<rect x="${x-3}" y="${y1}" width="${w+6}" height="4" fill="#9a6a3c"/><rect x="${x-3}" y="${y1+4}" width="${w+6}" height="1.5" fill="#3a2414"/>`}
  return out}
function hangSign(x,y,w,h,text,fs,col){return`<path d="M${x+w*.2} ${y-14} V${y} M${x+w*.8} ${y-14} V${y}" stroke="#3a2a1c" stroke-width="1.2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${col||'#1f3b33'}" stroke="#d6b064" stroke-width="1.4"/><text x="${x+w/2}" y="${y+h*.72}" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${fs}" fill="#f3dc9c" text-anchor="middle" letter-spacing=".5"${text.length*fs*.5>w-6?` textLength="${w-6}" lengthAdjust="spacingAndGlyphs"`:''}>${text}</text>`}
function pendant(x,len,on){return`<path d="M${x} 0 V${len}" stroke="#2a1d12" stroke-width="1.4"/><path d="M${x-11} ${len+12} L${x-5} ${len} H${x+5} L${x+11} ${len+12}Z" fill="#1f3b33" stroke="#11201b" stroke-width="1.2"/>`+(on?`<ellipse cx="${x}" cy="${len+13}" rx="8" ry="2.5" fill="#fff6d6"/><circle cx="${x}" cy="${len+18}" r="46" fill="url(#gGlow)" opacity=".55"/><polygon points="${x-10},${len+13} ${x+10},${len+13} ${x+48},${len+150} ${x-48},${len+150}" fill="url(#gCone)" opacity=".6"/>`:'')}

function shopBG(night){
  const vx=200,vy=128;let s=DEFS;
  s+=`<rect width="400" height="300" fill="#cdb48a"/>`;
  s+=[0,1,2,3,4,5].map(i=>`<path d="M${150+i*20} 66 L${-300+i*200} -120" stroke="#b89c70" stroke-width="2"/>`).join('');
  s+=`<polygon points="0,-120 150,66 150,178 0,328" fill="#e6cfa4"/><polygon points="400,-120 250,66 250,178 400,328" fill="#dcc296"/>`;
  s+=`<rect x="150" y="66" width="100" height="112" fill="#f1dfba"/>`;
  s+=`<polygon points="150,178 250,178 372,300 28,300" fill="#9a6a3e"/>`;
  s+=[...Array(17)].map((_,k)=>{const x=150+k*6.25;return`<line x1="${x}" y1="178" x2="${200+(x-200)*3.44}" y2="300" stroke="#7d5330" stroke-width=".9"/>`}).join('');
  s+=[184,192,203,218,240,270].map(y=>{const t=(y-128)/50;return`<line x1="${200-50*t}" y1="${y}" x2="${200+50*t}" y2="${y}" stroke="#7d5330" stroke-width=".7"/>`}).join('');
  s+=`<polygon points="185,178 215,178 252,300 148,300" fill="#8e2430"/><polygon points="187.5,179.5 212.5,179.5 246,298 154,298" fill="none" stroke="#e2b45a" stroke-width="1.2"/>`;
  s+=`<polygon points="150,178 250,178 280,208 120,208" fill="url(#gFloorShade)" opacity=".5"/>`;
  /* back wall */
  s+=frontShelf(153,98,28,78,3,4)+frontShelf(219,98,28,78,3,9);
  s+=`<rect x="160" y="70" width="80" height="18" rx="2" fill="#1f3b33" stroke="#d6b064" stroke-width="1.5"/><text x="200" y="82.8" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="9.6" fill="#f3dc9c" text-anchor="middle" textLength="72" lengthAdjust="spacingAndGlyphs">LONG OVERDUE BOOKS</text>`;
  s+=`<rect x="185" y="112" width="30" height="66" fill="${night?'#3a3324':'#b79b70'}" stroke="#4a321c" stroke-width="2"/><rect x="188" y="116" width="24" height="26" fill="none" stroke="#8c7350" stroke-width="1"/><rect x="188" y="146" width="24" height="28" fill="none" stroke="#8c7350" stroke-width="1"/><rect x="190" y="120" width="20" height="7" fill="#f4f1e6"/><text x="200" y="125.6" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="4.6" fill="#222" text-anchor="middle">STAFF ONLY</text><circle cx="210" cy="147" r="1.6" fill="#d9b54a"/>`;
  /* side shelves */
  s+=sideShelves({vx,vy,xf:0,xa:10,xb:146,ya:10,yb:290,rows:5,seed:1});
  s+=sideShelves({vx,vy,xf:400,xa:296,xb:254,ya:10,yb:290,rows:5,seed:7});
  s+=hangSign(36,38,56,15,'MYSTERY',10.5)+hangSign(104,84,34,11,'TRAVEL',7.4)+hangSign(262,90,28,10,'POETRY',6.4,'#3b2c52');
  s+=pendant(138,22,!night)+pendant(262,22,!night);
  /* ladder on the left shelves */
  s+=`<path d="M112 250 L138 64 M124 252 L148 70" stroke="#6b4426" stroke-width="3"/>${[0,1,2,3,4,5,6,7].map(i=>{const t=i/8;return`<path d="M${112+26*t} ${250-186*t} L${124+24*t} ${252-182*t}" stroke="#6b4426" stroke-width="2.2"/>`}).join('')}<circle cx="114" cy="252" r="3" fill="#333"/><circle cx="126" cy="254" r="3" fill="#333"/>`;
  /* rare book cabinet */
  s+=`<rect x="294" y="58" width="102" height="134" fill="#4a2c18" stroke="#24150b" stroke-width="2"/><rect x="304" y="62" width="82" height="9" fill="#24150b"/><text x="345" y="69" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="6.4" fill="#e6c477" text-anchor="middle" textLength="76" lengthAdjust="spacingAndGlyphs">RARE &amp; COLLECTIBLE</text>`;
  s+=`<rect x="300" y="75" width="90" height="110" fill="#e9dcc0"/>`;
  const stands=[[312,1],[345,1],[378,0],[312,1],[345,1],[378,2],[312,1],[345,1],[378,1]];
  s+=stands.map(([x,st],i)=>{const r=Math.floor(i/3),yb=104+r*28;let g=`<rect x="300" y="${yb}" width="90" height="3" fill="#cfe4ea" stroke="#9fb6bc" stroke-width=".6"/>`;
    g+=`<path d="M${x-7} ${yb} L${x-3} ${yb-17} M${x+7} ${yb} L${x+3} ${yb-17} M${x-5} ${yb-6} H${x+5}" stroke="#8a5a32" stroke-width="1.6"/>`;
    if(st===0)g+=`<rect x="${x-9}" y="${yb-22}" width="18" height="20" fill="#2f4d7a" stroke="#1a2a44"/><rect x="${x-7}" y="${yb-19}" width="14" height="2" fill="#d9b54a"/><rect x="${x-6}" y="${yb-14}" width="12" height="6" fill="none" stroke="#d9b54a" stroke-width=".7"/>`;
    if(st===2)g+=`<rect x="${x-9}" y="${yb-22}" width="18" height="20" fill="#7a2230" stroke="#3a0f16"/><circle cx="${x}" cy="${yb-12}" r="4" fill="none" stroke="#d9b54a" stroke-width=".9"/>`;
    g+=`<rect x="${x-6}" y="${yb-3.5}" width="12" height="3.5" fill="#fff" stroke="#999" stroke-width=".4"/>`;return g}).join('');
  s+=`<rect x="300" y="75" width="90" height="110" fill="url(#gGlass)"/><path d="M345 75 V185" stroke="#4a2c18" stroke-width="2.4"/><path d="M308 80 L330 180 M318 80 L336 158" stroke="#fff" stroke-width="1.4" opacity=".45"/><rect x="341" y="174" width="8" height="10" rx="1" fill="#d9b54a" stroke="#6b4a18" stroke-width=".8"/><circle cx="345" cy="178" r="1.2" fill="#3a2414"/><rect x="344.4" y="178" width="1.2" height="3.2" fill="#3a2414"/>`;
  /* counter */
  s+=`<polygon points="256,198 400,198 400,190 266,190" fill="#b07a45" stroke="#3a2414" stroke-width="1.5"/><rect x="256" y="198" width="144" height="70" fill="url(#pWood)" stroke="#3a2414" stroke-width="2"/><rect x="256" y="198" width="144" height="5" fill="#000" opacity=".25"/>`;
  s+=`<rect x="352" y="168" width="40" height="24" rx="2" fill="#3a3d44" stroke="#15161a" stroke-width="1.5"/><rect x="356" y="160" width="26" height="10" rx="1.5" fill="#22252b"/><rect x="359" y="162" width="20" height="6" fill="${night?'#2b3a2b':'#8fe09a'}"/>${[0,1,2,3].map(i=>`<rect x="${357+i*8.5}" y="174" width="6" height="3" fill="#cfd2d8"/>`).join('')}`;
  s+=[0,1,2,3,4,5].map(i=>`<rect x="${288+(i%2)}" y="${186-i*4.2}" width="${34-i}" height="4.2" fill="${['#c96b2a','#2f6b8f','#d9a521','#4f7f43','#e6d6b0','#8c2a3c'][i]}" stroke="#2a1a10" stroke-width=".6"/>`).join('')+`<circle cx="316" cy="160" r="2.2" fill="#7a3cc8"/>`;
  if(S.flags.taped)s+=[0,1,2,3,4,5].map(i=>`<rect x="${300}" y="${186.5-i*4.2}" width="6" height="2" fill="#f1e2b3"/>`).join('');
  if(S.flags.atlas)s+=`<path d="M262 188 L276 184 L290 188 L290 190 L276 186.5 L262 190Z" fill="#f1ead8" stroke="#333" stroke-width=".6"/><rect x="279" y="185.4" width="7" height="2.4" fill="none" stroke="#7a3cc8" stroke-width=".9"/>`;
  if(S.flags.phones)s+=[0,1,2,3].map(i=>`<rect x="${330+i*1.5}" y="${186-i*2}" width="14" height="3" rx="1" fill="#111" stroke="#555" stroke-width=".5"/>`).join('');
  /* front left: pillars, reading chair, display table */
  const pil=x=>`<rect x="${x}" y="128" width="13" height="172" rx="2" fill="#a8afb8" stroke="#3a3f46" stroke-width="2"/><rect x="${x+2}" y="132" width="3" height="164" fill="#e2e6ea" opacity=".7"/><rect x="${x}" y="142" width="13" height="5" fill="#3a3f46"/>`;
  s+=pil(2)+pil(24);
  s+=`<g><path d="M48 290 V232 Q48 206 76 206 H96 Q124 206 124 232 V290Z" fill="#2f7a46" stroke="#123020" stroke-width="2.4"/><path d="M56 238 Q86 226 116 238 V262 H56Z" fill="#3c9257"/><path d="M40 246 Q40 232 54 234 V290 H40Z M132 246 Q132 232 118 234 V290 H132Z" fill="#2a6b3e" stroke="#123020" stroke-width="2.4"/><path d="M60 214 Q86 208 112 214" stroke="#5fb07a" stroke-width="2" fill="none"/><rect x="52" y="262" width="68" height="20" rx="4" fill="#358a50" stroke="#123020" stroke-width="2"/></g>`;
  s+=`<polygon points="150,228 228,228 236,240 142,240" fill="#a8743d" stroke="#3a2414" stroke-width="1.5"/><rect x="142" y="240" width="94" height="10" fill="#7a4e28" stroke="#3a2414" stroke-width="1.5"/><path d="M148 250 V296 M230 250 V296" stroke="#3a2414" stroke-width="4"/>`;
  s+=[[158,0],[178,4],[204,8]].map(([x,sd])=>[0,1,2].map(i=>`<rect x="${x+(i%2)}" y="${230-i*4}" width="18" height="4" fill="${BOOKC[(sd+i*3)%12]}" stroke="#2a1a10" stroke-width=".5"/>`).join('')).join('')+`<rect x="208" y="210" width="16" height="12" fill="#fffdf4" stroke="#555" stroke-width=".6"/><text x="216" y="215.6" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="3.6" fill="#b8432f" text-anchor="middle">STAFF</text><text x="216" y="219.6" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="3.6" fill="#b8432f" text-anchor="middle">PICKS</text>`;
  if(night){
    s+=`<rect width="400" height="300" fill="#08102a" opacity=".66"/>`;
    s+=`<polygon points="0,300 0,150 90,300" fill="#7f9ad6" opacity=".14"/>`;
    s+=`<rect x="60" y="4" width="34" height="13" rx="1.5" fill="#062512" stroke="#0b0" stroke-width=".6"/><text x="77" y="14" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="9.5" fill="#46ff86" text-anchor="middle">EXIT</text><circle cx="77" cy="10" r="30" fill="#46ff86" opacity=".08"/>`;
    s+=`<rect x="359" y="162" width="20" height="6" fill="#43d36a" opacity=".5"/>`;
  }
  if(S.flags.doorLine)s+=`<rect x="185" y="176" width="30" height="2.6" fill="#fff4c4"/><ellipse cx="200" cy="180" rx="34" ry="5" fill="#ffe9a3" opacity=".45"/>`;
  if(S.flags.doorFull)s+=`<rect x="185" y="112" width="30" height="66" fill="#fff8dc"/><circle cx="200" cy="146" r="70" fill="url(#gGlow)" opacity=".8"/>`;
  s+=`<rect width="400" height="300" fill="url(#gVig)"/>`;
  return s}

function agencyBG(){const vx=200,vy=118;let s=DEFS;
  s+=`<rect width="400" height="300" fill="#1c2f3a"/><polygon points="0,-42 400,-42 290,46 110,46" fill="#18272f"/>`;
  s+=`<polygon points="0,-42 110,46 110,170 0,234" fill="#25404e"/><polygon points="400,-42 290,46 290,170 400,234" fill="#223a47"/><rect x="110" y="46" width="180" height="124" fill="#2e4c5c"/>`;
  s+=`<polygon points="110,170 290,170 400,234 400,300 0,300 0,234" fill="#4a3226"/>`+[...Array(13)].map((_,k)=>{const x=110+k*15;return`<line x1="${x}" y1="170" x2="${200+(x-200)*3.6}" y2="300" stroke="#3a261c" stroke-width="1"/>`}).join('');
  s+=`<rect x="110" y="160" width="180" height="10" fill="#1d1612" opacity=".6"/>`;
  /* corkboard with string */
  s+=`<rect x="122" y="62" width="82" height="62" fill="url(#pCork)" stroke="#5a3a22" stroke-width="3"/>`;
  const pins=[[134,74],[160,70],[188,78],[146,102],[176,106],[196,96]];
  s+=[[0,2],[1,3],[2,4],[3,5],[0,4]].map(([a,b])=>`<line x1="${pins[a][0]}" y1="${pins[a][1]}" x2="${pins[b][0]}" y2="${pins[b][1]}" stroke="#d61f2c" stroke-width="1.1"/>`).join('');
  s+=pins.map(([x,y],i)=>`<rect x="${x-6}" y="${y-3}" width="${i%2?12:10}" height="${i%2?9:12}" fill="${i%3===0?'#fff':i%3===1?'#f6efc4':'#e9eef6'}" stroke="#777" stroke-width=".4" transform="rotate(${(i*7)%11-5} ${x} ${y})"/><circle cx="${x}" cy="${y-2}" r="1.4" fill="#d61f2c"/>`).join('');
  /* AHA sign */
  s+=`<g transform="rotate(-5 236 80)"><rect x="212" y="58" width="50" height="40" fill="#c9a26b" stroke="#8a6a3e" stroke-width="1.4"/><path d="M212 62 h50 M212 94 h50" stroke="#b28d58" stroke-width=".7"/><text x="237" y="88" font-family="Anton,Impact,sans-serif" font-size="25" fill="#d0202e" text-anchor="middle">AHA!</text></g>`;
  /* comic longboxes */
  s+=[[226,140],[258,140],[242,124]].map(([x,y])=>`<rect x="${x}" y="${y}" width="30" height="16" fill="#f1efe8" stroke="#8a8a8a" stroke-width="1"/><rect x="${x+8}" y="${y+5}" width="14" height="5" fill="#fff" stroke="#bbb" stroke-width=".4"/><text x="${x+15}" y="${y+9}" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="3.6" fill="#333" text-anchor="middle">COMICS</text>`).join('');
  /* snack shelf on left wall (perspective) */
  const sL=x=>(vx-x)/vx,YL=(y,x)=>vy+(y-vy)*sL(x);
  s+=`<polygon points="${pts([[18,YL(70,18)],[92,YL(70,92)],[92,YL(108,92)],[18,YL(108,18)]])}" fill="#1b2e38"/><polygon points="${pts([[18,YL(108,18)],[92,YL(108,92)],[92,YL(114,92)],[18,YL(114,18)]])}" fill="#7a5130"/>`;
  s+=`<g transform="skewY(${Math.atan2(YL(80,92)-YL(80,18),74)*180/Math.PI})"><text x="55" y="${YL(92,55)-Math.tan(Math.atan2(YL(80,92)-YL(80,18),74))*55+4}" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="14" fill="#f5f3ee" text-anchor="middle">SNACKS</text></g>`;
  s+=`<path d="M40 ${YL(106,40)} l6 -3 l3 3" stroke="#d9a521" stroke-width="1.6" fill="none"/>`;
  /* door on right wall */
  s+=`<polygon points="316,84 352,74 352,205 316,184" fill="#6b4426" stroke="#24150b" stroke-width="2"/><polygon points="320,90 348,82 348,136 320,138" fill="none" stroke="#4f301b" stroke-width="1.2"/><polygon points="320,146 348,144 348,196 320,180" fill="none" stroke="#4f301b" stroke-width="1.2"/><circle cx="322" cy="142" r="2.4" fill="#d9b54a"/><polygon points="316,184 352,205 356,207 318,186" fill="#ffe9a3" opacity=".8"/>`;
  /* finder hook */
  s+=S.flags.finderTaken?`<path d="M300 112 v-6" stroke="#999" stroke-width="1.6"/><circle cx="300" cy="104" r="2" fill="#999"/>`:`<path d="M300 104 v4" stroke="#999" stroke-width="1.4"/><circle cx="300" cy="118" r="9" fill="#c79a3a" stroke="#4a3012" stroke-width="2"/><circle cx="300" cy="118" r="6.4" fill="#f3ead2"/><path d="M300 118 l3.6 -4.6" stroke="#111" stroke-width="1.8" stroke-linecap="round"/><circle cx="300" cy="118" r="1.2" fill="#111"/>`;
  /* hanging bulb */
  s+=`<path d="M200 0 V30" stroke="#111" stroke-width="1.2"/><circle cx="200" cy="36" r="6" fill="#fff6cf"/><circle cx="200" cy="40" r="70" fill="url(#gGlow)" opacity=".55"/><polygon points="194,40 206,40 300,230 100,230" fill="url(#gCone)" opacity=".5"/>`;
  /* chairs behind */
  const chairBack=(x)=>`<rect x="${x}" y="134" width="34" height="46" rx="3" fill="#7a5032" stroke="#2a1a10" stroke-width="2"/>${[0,1,2].map(i=>`<rect x="${x+5+i*9}" y="140" width="6" height="34" fill="#5e3b22"/>`).join('')}`;
  s+=chairBack(146)+chairBack(220);
  /* table */
  s+=`<polygon points="130,176 270,176 318,214 82,214" fill="#9a6538" stroke="#2a1a10" stroke-width="2.2"/><polygon points="130,176 270,176 276,181 124,181" fill="#b47a46"/><rect x="82" y="214" width="236" height="14" fill="#6e4426" stroke="#2a1a10" stroke-width="2"/><rect x="180" y="216" width="40" height="10" fill="#5a361e" stroke="#2a1a10" stroke-width="1.2"/><rect x="194" y="220" width="12" height="2.4" rx="1" fill="#d9b54a"/><path d="M92 228 V290 M308 228 V290" stroke="#3a2414" stroke-width="6"/>`;
  /* items */
  s+=`<g><rect x="138" y="188" width="26" height="12" rx="3" fill="#1d1d22"/><path d="M140 188 q11 -9 22 0" stroke="#1d1d22" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="151" cy="194" r="3.4" fill="#444"/></g>`;
  s+=`<g transform="rotate(-8 186 196)"><rect x="174" y="188" width="26" height="16" fill="#c4162b" stroke="#5a0a12" stroke-width="1.2"/><rect x="176" y="189" width="2" height="14" fill="#8a0f1e"/><text x="188" y="198.6" font-family="Anton,Impact,sans-serif" font-size="5.4" fill="#fff" text-anchor="middle">AHA!</text></g>`;
  s+=`<g><rect x="238" y="182" width="26" height="16" rx="2" fill="#f2f0ea" stroke="#333" stroke-width="1.2"/><rect x="238" y="192" width="26" height="6" fill="#d61f2c"/><circle cx="251" cy="189" r="5" fill="#222" stroke="#999" stroke-width="1"/><circle cx="251" cy="189" r="2" fill="#4a6a9a"/></g>`;
  /* side chairs */
  s+=`<g><rect x="34" y="176" width="38" height="56" rx="3" fill="#7a5032" stroke="#2a1a10" stroke-width="2"/><rect x="28" y="228" width="52" height="10" fill="#8a5a36" stroke="#2a1a10" stroke-width="2"/><path d="M32 238 V292 M76 238 V292" stroke="#3a2414" stroke-width="4"/></g>`;
  s+=`<g><rect x="328" y="172" width="40" height="58" rx="3" fill="#7a5032" stroke="#2a1a10" stroke-width="2"/>${[0,1,2].map(i=>`<rect x="${334+i*11}" y="178" width="7" height="46" fill="#5e3b22"/>`).join('')}<rect x="320" y="226" width="56" height="10" fill="#8a5a36" stroke="#2a1a10" stroke-width="2"/><path d="M324 236 V292 M372 236 V292" stroke="#3a2414" stroke-width="4"/></g>`;
  /* backpack */
  s+=`<g><path d="M14 296 Q8 252 40 246 Q72 252 66 296Z" fill="#6e36b8" stroke="#2a1046" stroke-width="2.4"/><path d="M24 296 V272 Q40 264 56 272 V296" fill="#5a2a9a" stroke="#2a1046" stroke-width="1.6"/><path d="M30 250 Q40 238 50 250" stroke="#2a1046" stroke-width="3" fill="none"/><rect x="34" y="276" width="12" height="4" rx="1" fill="#d9b54a"/></g>`;
  s+=`<rect width="400" height="300" fill="url(#gVig)"/>`;return s}

function foodBG(){let s=DEFS;
  s+=`<rect width="400" height="300" fill="#efe1c6"/><rect width="400" height="46" fill="url(#gSky)"/>`+[0,1,2,3,4].map(i=>`<path d="M${i*100} 46 Q${i*100+50} 0 ${i*100+100} 46" stroke="#e8e8e8" stroke-width="4" fill="none"/>`).join('')+`<rect y="42" width="400" height="6" fill="#d8d0c0"/>`;
  const stall=(x,w,awn,name,sub)=>`<rect x="${x}" y="64" width="${w}" height="82" fill="#f6f0e2" stroke="#8a7a60" stroke-width="1.5"/><rect x="${x}" y="54" width="${w}" height="18" fill="${awn}"/>${[...Array(Math.floor(w/12))].map((_,i)=>`<path d="M${x+i*12} 72 q6 8 12 0" fill="${awn}"/>`).join('')}<text x="${x+w/2}" y="67.5" font-family="Anton,Impact,sans-serif" font-size="11" fill="#fff" text-anchor="middle" letter-spacing=".6">${name}</text><rect x="${x+8}" y="86" width="${w-16}" height="22" fill="#24242a"/>${[0,1,2].map(i=>`<rect x="${x+12}" y="${90+i*6}" width="${w*.4}" height="2" fill="#f3d36b" opacity=".8"/><rect x="${x+w-26}" y="${90+i*6}" width="10" height="2" fill="#fff" opacity=".7"/>`).join('')}<rect x="${x}" y="118" width="${w}" height="28" fill="${awn}" opacity=".85"/><rect x="${x}" y="116" width="${w}" height="4" fill="#ddd"/>`;
  s+=stall(16,112,'#d1382c','PRETZELS')+stall(144,112,'#2f8a6a','NOODLES')+stall(272,112,'#e39a1f','SMOOTHIES');
  s+=`<polygon points="0,146 400,146 400,300 0,300" fill="#e6d7b8"/>`+[...Array(21)].map((_,k)=>{const x=k*20;return`<line x1="${x}" y1="146" x2="${200+(x-200)*2.6}" y2="300" stroke="#cdbd98" stroke-width="1"/>`}).join('')+[152,160,171,186,206,234,272].map(y=>`<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="#cdbd98" stroke-width="1"/>`).join('');
  const tbl=(x,y,sc)=>`<ellipse cx="${x}" cy="${y}" rx="${18*sc}" ry="${5*sc}" fill="#fafafa" stroke="#888" stroke-width="1"/><rect x="${x-1.5*sc}" y="${y}" width="${3*sc}" height="${16*sc}" fill="#888"/>${[-1,1].map(d=>`<rect x="${x+d*22*sc-5*sc}" y="${y-8*sc}" width="${10*sc}" height="${20*sc}" rx="${2*sc}" fill="#d1382c" opacity=".9"/>`).join('')}`;
  s+=tbl(70,170,.8)+tbl(200,166,.7)+tbl(330,172,.8)+tbl(120,196,1.1)+tbl(290,198,1.1);
  s+=`<polygon points="20,232 380,232 400,262 0,262" fill="#fbfbf8" stroke="#777" stroke-width="2"/><rect x="0" y="262" width="400" height="8" fill="#bdbdbd"/>`;
  s+=[[60,234,-8],[92,238,6],[124,233,-3],[150,240,10]].map(([x,y,r],i)=>`<rect x="${x}" y="${y}" width="40" height="18" fill="${['#e9dcc0','#cfe0ee','#f6efd6','#e8f0dd'][i]}" stroke="#666" stroke-width="1" transform="rotate(${r} ${x+20} ${y+9})"/><path d="M${x+5} ${y+5} h28 M${x+5} ${y+9} h22 M${x+5} ${y+13} h26" stroke="#888" stroke-width="1" transform="rotate(${r} ${x+20} ${y+9})"/>`).join('');
  s+=`<polygon points="210,246 270,246 276,256 204,256" fill="#2d2f36" stroke="#111" stroke-width="1.2"/><polygon points="214,246 266,246 262,214 218,214" fill="#3a3d46" stroke="#111" stroke-width="1.2"/><rect x="222" y="218" width="36" height="24" fill="#7fb8e0" opacity=".8"/>`;
  s+=`<rect x="300" y="226" width="16" height="20" rx="2" fill="#fff" stroke="#666"/><rect x="300" y="232" width="16" height="6" fill="#8a5a36"/><path d="M304 222 q2 -4 0 -8 M310 222 q2 -4 0 -8" stroke="#ccc" stroke-width="1" fill="none"/>`;
  s+=[[330,248,-20,'#d61f2c'],[344,250,15,'#2a62d6']].map(([x,y,r,c])=>`<rect x="${x}" y="${y}" width="22" height="3" rx="1" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  s+=`<rect width="400" height="300" fill="url(#gVig)" opacity=".6"/>`;return s}

function cornerBG(){let s=DEFS;
  s+=`<rect width="400" height="300" fill="#e2c99c"/>`+frontShelf(14,16,372,214,4,3,true)+`<rect y="236" width="400" height="64" fill="#8c5a32"/>`+[...Array(9)].map((_,k)=>`<line x1="${k*50}" y1="236" x2="${k*50-30}" y2="300" stroke="#6e4426"/>`).join('');
  s+=hangSign(40,2,60,12,'FICTION',9)+hangSign(300,2,60,12,'YOUNG ADULT',8.2,'#3b2c52');
  s+=`<g><rect x="150" y="196" width="170" height="10" fill="#6b6f78" stroke="#2a2c32" stroke-width="1.6"/><rect x="150" y="240" width="170" height="10" fill="#6b6f78" stroke="#2a2c32" stroke-width="1.6"/><path d="M156 196 V262 M314 196 V262" stroke="#2a2c32" stroke-width="4"/>`+[...Array(14)].map((_,i)=>`<rect x="${158+i*11}" y="${172+((i*7)%5)*2}" width="9" height="${24-((i*7)%5)*2}" fill="${BOOKC[(i*5)%12]}" stroke="#222" stroke-width=".5"/>`).join('')+[...Array(10)].map((_,i)=>`<rect x="${160+i*15}" y="${222}" width="13" height="18" fill="${BOOKC[(i*3+2)%12]}" stroke="#222" stroke-width=".5"/>`).join('')+`<circle cx="160" cy="268" r="7" fill="#222"/><circle cx="310" cy="268" r="7" fill="#222"/><rect x="296" y="206" width="22" height="12" fill="#fffdf2" stroke="#666" stroke-width=".6"/><text x="307" y="214.4" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="5.6" fill="#b8432f" text-anchor="middle">RETURNS</text></g>`;
  s+=`<path d="M60 0 V18" stroke="#2a1d12" stroke-width="1.4"/><circle cx="60" cy="30" r="60" fill="url(#gGlow)" opacity=".45"/><rect width="400" height="300" fill="url(#gVig)"/>`;return s}

function fountainBG(){const vx=200,vy=120;let s=DEFS;
  s+=`<rect width="400" height="300" fill="#d9e8ec"/><polygon points="0,0 400,0 268,70 132,70" fill="url(#gSky)"/>`+[0,1,2,3,4,5,6].map(i=>{const t=i/6;return`<path d="M${-60+520*t} 0 L${132+136*t} 70" stroke="#f6f6f6" stroke-width="3"/>`}).join('')+[10,30,52].map(y=>{const k=(vy-y)/(vy-70);return`<path d="M${200-68*k} ${y} Q200 ${y-14*k} ${200+68*k} ${y}" stroke="#fff" stroke-width="2" fill="none"/>`}).join('');
  s+=`<rect x="132" y="70" width="136" height="80" fill="#c8d6da"/><rect x="150" y="96" width="100" height="40" fill="#9fb4ba"/><path d="M160 136 L200 104 L240 136" stroke="#6e858c" stroke-width="3" fill="none"/>`;
  const sideL=x=>(vx-x)/vx,YL=(y,x)=>vy+(y-vy)*sideL(x);
  const front=(x0,x1,col,sign)=>{const top=40,bot=262;let g=`<polygon points="${pts([[x0,YL(top,x0)],[x1,YL(top,x1)],[x1,YL(bot,x1)],[x0,YL(bot,x0)]])}" fill="#f2efe8" stroke="#9aa" stroke-width="1"/>`;g+=`<polygon points="${pts([[x0+3,YL(top+8,x0+3)],[x1-3,YL(top+8,x1-3)],[x1-3,YL(top+34,x1-3)],[x0+3,YL(top+34,x0+3)]])}" fill="${col}"/>`;g+=`<polygon points="${pts([[x0+5,YL(top+48,x0+5)],[x1-5,YL(top+48,x1-5)],[x1-5,YL(bot-4,x1-5)],[x0+5,YL(bot-4,x0+5)]])}" fill="#bfe2ee" opacity=".9"/><polygon points="${pts([[x0+5,YL(top+48,x0+5)],[x1-5,YL(top+48,x1-5)],[x1-5,YL(bot-4,x1-5)],[x0+5,YL(bot-4,x0+5)]])}" fill="url(#gGlass)"/>`;return g};
  s+=front(0,56,'#d1382c')+front(60,104,'#2f6b8f')+front(108,130,'#7a3cc8');
  const sideR=x=>(x-vx)/(400-vx),YR=(y,x)=>vy+(y-vy)*sideR(x);
  const frontR=(x0,x1,col)=>{const top=40,bot=262;return`<polygon points="${pts([[x0,YR(top,x0)],[x1,YR(top,x1)],[x1,YR(bot,x1)],[x0,YR(bot,x0)]])}" fill="#eceae2" stroke="#9aa" stroke-width="1"/><polygon points="${pts([[x0-3,YR(top+8,x0-3)],[x1+3,YR(top+8,x1+3)],[x1+3,YR(top+34,x1+3)],[x0-3,YR(top+34,x0-3)]])}" fill="${col}"/><polygon points="${pts([[x0-5,YR(top+48,x0-5)],[x1+5,YR(top+48,x1+5)],[x1+5,YR(bot-4,x1+5)],[x0-5,YR(bot-4,x0-5)]])}" fill="#ffe6b0" opacity=".85"/>`};
  s+=frontR(400,344,'#e39a1f')+frontR(340,296,'#2f8a6a')+frontR(292,270,'#c4162b');
  s+=`<polygon points="132,150 268,150 400,262 400,300 0,300 0,262" fill="#cfc8ba"/>`+[...Array(15)].map((_,k)=>{const x=132+k*9.7;return`<line x1="${x}" y1="150" x2="${200+(x-200)*4.7}" y2="300" stroke="#bbb3a3"/>`}).join('')+[156,166,182,206,242,292].map(y=>`<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="#bbb3a3"/>`).join('');
  /* fountain */
  s+=`<ellipse cx="200" cy="232" rx="112" ry="26" fill="#8f939c" stroke="#3a3d44" stroke-width="2.4"/><ellipse cx="200" cy="228" rx="100" ry="19" fill="url(#gWater)"/><path d="M118 228 q20 6 40 0 q20 -6 40 0 q20 6 40 0 q20 -6 40 0" stroke="#d9f4ff" stroke-width="1.6" fill="none" opacity=".8"/><rect x="88" y="232" width="224" height="16" fill="#8f939c"/><ellipse cx="200" cy="248" rx="112" ry="22" fill="#7a7e87" stroke="#3a3d44" stroke-width="2.4"/><path d="M88 232 V248 M312 232 V248" stroke="#3a3d44" stroke-width="2.4"/>`;
  s+=`<rect x="193" y="160" width="14" height="68" fill="#a3a8b0" stroke="#3a3d44" stroke-width="1.8"/><ellipse cx="200" cy="186" rx="34" ry="8" fill="#a3a8b0" stroke="#3a3d44" stroke-width="1.8"/><ellipse cx="200" cy="184" rx="30" ry="5.5" fill="url(#gWater)"/><ellipse cx="200" cy="158" rx="16" ry="4.4" fill="#a3a8b0" stroke="#3a3d44" stroke-width="1.6"/>`;
  s+=`<path d="M200 152 Q182 120 158 186 M200 152 Q218 120 242 186 M200 152 Q196 128 176 184 M200 152 Q204 128 224 184" stroke="#e6f8ff" stroke-width="2.4" fill="none" opacity=".9"/><path d="M168 186 Q150 196 132 226 M232 186 Q250 196 268 226" stroke="#e6f8ff" stroke-width="1.8" fill="none" opacity=".8"/>`+[...Array(14)].map((_,i)=>`<circle cx="${140+i*9}" cy="${214+((i*7)%5)*3}" r="1.2" fill="#fff"/>`).join('');
  /* bench and planter */
  s+=`<g><rect x="6" y="248" width="120" height="9" rx="2" fill="#8c5a32" stroke="#2a1a10" stroke-width="1.6"/><rect x="6" y="228" width="120" height="8" rx="2" fill="#8c5a32" stroke="#2a1a10" stroke-width="1.6"/><path d="M14 236 V248 M118 236 V248" stroke="#2a1a10" stroke-width="3"/><path d="M14 257 V290 M118 257 V290" stroke="#2a2c32" stroke-width="4"/></g><g><rect x="340" y="246" width="50" height="44" fill="#6b6f78" stroke="#2a2c32" stroke-width="1.6"/>${[...Array(9)].map((_,i)=>`<path d="M365 246 Q${342+i*6} ${220-((i*5)%4)*6} ${330+i*8} ${206+((i*3)%5)*4}" stroke="#3f8a4f" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  s+=`<rect width="400" height="300" fill="url(#gVig)" opacity=".7"/>`;return s}

function doorBG(){let s=DEFS;s+=`<rect width="400" height="300" fill="#060509"/><ellipse cx="200" cy="268" rx="120" ry="20" fill="#2a2030" opacity=".8"/><circle cx="200" cy="150" r="150" fill="url(#gGlow)" opacity=".14"/>`;
  s+=`<rect x="140" y="44" width="120" height="226" fill="#3a2516" stroke="#120a05" stroke-width="4"/><rect x="150" y="54" width="100" height="216" fill="#6a4226"/>`+[0,1,2,3,4].map(i=>`<rect x="${150+i*20}" y="54" width="20" height="216" fill="${i%2?'#6f4629':'#643d22'}" stroke="#3a2414" stroke-width="1"/>`).join('')+[90,230].map(y=>`<rect x="146" y="${y}" width="70" height="10" rx="2" fill="#2b2b30" stroke="#0d0d10" stroke-width="1.4"/>${[0,1,2].map(i=>`<circle cx="${156+i*24}" cy="${y+5}" r="2" fill="#77777f"/>`).join('')}`).join('');
  s+=`<rect x="228" y="148" width="14" height="30" rx="3" fill="#2b2b30" stroke="#0d0d10" stroke-width="1.4"/><circle cx="235" cy="158" r="5" fill="#c79a3a" stroke="#4a3012" stroke-width="1.6"/><rect x="233.6" y="166" width="2.8" height="7" fill="#ffe6a0"/><rect x="146" y="268" width="108" height="3" fill="#ffe6a0" opacity=".9"/><ellipse cx="200" cy="274" rx="70" ry="6" fill="#ffe6a0" opacity=".25"/>`;return s}

function hallBG(){const vx=200,vy=140;let s=DEFS;
  s+=`<rect width="400" height="300" fill="#1d1a24"/>`;
  s+=`<polygon points="0,-60 170,92 170,190 0,320" fill="url(#pStone)"/><polygon points="400,-60 230,92 230,190 400,320" fill="url(#pStone)"/><polygon points="0,-60 170,92 170,190 0,320" fill="#000" opacity=".25"/><polygon points="400,-60 230,92 230,190 400,320" fill="#000" opacity=".35"/>`;
  s+=`<rect x="170" y="92" width="60" height="98" fill="#2e2a36"/>`;
  s+=`<path d="M184 186 V124 Q200 96 216 124 V186Z" fill="#0b1024" stroke="#6a6475" stroke-width="3"/><path d="M200 102 V186 M184 146 H216" stroke="#6a6475" stroke-width="1.8"/><path d="M190 120 l20 66 M196 110 l14 50" stroke="#9fb3e6" stroke-width=".8" opacity=".5"/><path d="M204 104 l-6 22 l6 -2 l-5 20" stroke="#e8f0ff" stroke-width="1.2" fill="none" opacity=".75"/>`;
  s+=[1,.7,.48,.33].map(k=>`<path d="M${200-200*k} ${vy-200*k} Q200 ${vy-330*k} ${200+200*k} ${vy-200*k}" stroke="#3a3544" stroke-width="${6*k+1}" fill="none"/>`).join('');
  s+=`<polygon points="170,190 230,190 400,320 0,320" fill="#2a2630"/><polygon points="190,190 210,190 280,300 120,300" fill="#6a1626"/><polygon points="192,192 208,192 270,298 130,298" fill="none" stroke="#c9a24a" stroke-width="1"/>`;
  const sL=x=>(vx-x)/vx,YL=(y,x)=>vy+(y-vy)*sL(x);
  s+=[[16,56],[60,94],[100,128],[134,160]].map(([a,b])=>`<polygon points="${pts([[a,YL(40,a)],[b-4,YL(40,b-4)],[b-4,YL(276,b-4)],[a,YL(276,a)]])}" fill="#56606c" stroke="#1f242a" stroke-width="1.6"/>${[0,1,2].map(i=>`<polygon points="${pts([[a+5,YL(60+i*8,a+5)],[b-9,YL(60+i*8,b-9)],[b-9,YL(63+i*8,b-9)],[a+5,YL(63+i*8,a+5)]])}" fill="#2a3036"/>`).join('')}<path d="M${a+6} ${YL(130,a+6)} L${b-12} ${YL(196,b-12)} M${a+10} ${YL(122,a+10)} L${b-8} ${YL(188,b-8)} M${a+14} ${YL(118,a+14)} L${b-6} ${YL(176,b-6)}" stroke="#191c20" stroke-width="${2.6*sL(a)}"/>`).join('');
  const sR=x=>(x-vx)/(400-vx),YR=(y,x)=>vy+(y-vy)*sR(x);
  s+=[[388,330],[312,268]].map(([a,b])=>`<polygon points="${pts([[a,YR(50,a)],[b,YR(50,b)],[b,YR(150,b)],[a,YR(150,a)]])}" fill="#c79a3a" stroke="#4a3012" stroke-width="2"/><polygon points="${pts([[a-5,YR(58,a-5)],[b+5,YR(58,b+5)],[b+5,YR(142,b+5)],[a-5,YR(142,a-5)]])}" fill="#3a2e3a"/><circle cx="${(a+b)/2}" cy="${YR(88,(a+b)/2)}" r="${14*sR((a+b)/2)}" fill="#9a8aa8"/><polygon points="${pts([[(a+b)/2-12*sR(a),YR(108,(a+b)/2)],[(a+b)/2+12*sR(a),YR(108,(a+b)/2)],[(a+b)/2,YR(114,(a+b)/2)]])}" fill="#fff"/><path d="M${(a+b)/2-13*sR(a)} ${YR(108,(a+b)/2)} L${(a+b)/2+13*sR(a)} ${YR(108,(a+b)/2)}" stroke="#1a1418" stroke-width="2" stroke-dasharray="2 1.4"/><circle cx="${(a+b)/2-5*sR(a)}" cy="${YR(84,(a+b)/2)}" r="${2*sR(a)}" fill="#ffd23f"/><circle cx="${(a+b)/2+5*sR(a)}" cy="${YR(84,(a+b)/2)}" r="${2*sR(a)}" fill="#ffd23f"/>`).join('');
  const lamp=(x,y,k)=>`<circle cx="${x}" cy="${y}" r="${40*k}" fill="url(#gGlow)" opacity=".6"/><rect x="${x-6*k}" y="${y-9*k}" width="${12*k}" height="${18*k}" fill="#ffcf66"/><path d="M${x-6*k} ${y-9*k} v${18*k} M${x} ${y-9*k} v${18*k} M${x+6*k} ${y-9*k} v${18*k} M${x-8*k} ${y-9*k} h${16*k} M${x-8*k} ${y+9*k} h${16*k}" stroke="#141014" stroke-width="${2*k}"/>`;
  s+=lamp(36,YL(30,36),1)+lamp(150,YL(30,150),.4)+lamp(358,YR(30,358),.9)+lamp(250,YR(30,250),.36);
  s+=`<rect width="400" height="300" fill="#2a1b4a" opacity=".18"/><rect width="400" height="300" fill="url(#gVig)"/>`;return s}

const BG={agency:agencyBG,shop:()=>shopBG(false),shopnight:()=>shopBG(true),food:foodBG,corner:cornerBG,fountain:fountainBG,door:doorBG,hall:hallBG,black:()=>`<rect width="400" height="300" fill="#000"/>`};

const por=who=>`<img class="pi" src="art/p_${who}.webp" alt="" draggable="false">`;
const TEAMW=new Set(['tamsin','sloane','beck','rafe']),sideOf=w=>TEAMW.has(w)?'left':'right';
const TALK=new Set(['dax','sloanec','tamsin','sloane','beck','rafe','pryce','dunmore','wren','abernathy']);
const tpor=who=>TALK.has(who)?`<span class="tp" data-w="${who.replace(/c$/,'')}"><img class="pi" src="art/d_${who}.webp" alt="" draggable="false"><img class="pi tm_" src="art/d_${who}_m.webp" alt="" draggable="false"><img class="pi te_" src="art/d_${who}_e.webp" alt="" draggable="false"></span>`:por(who);
TALK.forEach(w=>['','_m','_e'].forEach(x=>{const i=new Image();i.src=`art/d_${w}${x}.webp`}));
let flapT=null,flapEnd=null;function flap(on,who,ms){clearTimeout(flapT);clearTimeout(flapEnd);document.querySelectorAll('.tp').forEach(t=>t.classList.remove('talk'));if(!on)return;
  const sel='.line .tp'+(who?`,.cutin .tp[data-w="${who}"]`:''),set=v=>document.querySelectorAll(sel).forEach(t=>t.classList.toggle('talk',v));let o=false;
  const step=()=>{o=!o;set(o);flapT=setTimeout(step,o?90+Math.random()*60:70+Math.random()*90)};step();
  flapEnd=setTimeout(()=>{clearTimeout(flapT);set(false)},ms||1500)}
(function blink(){document.querySelectorAll('.tp').forEach(t=>{t.classList.add('blink');setTimeout(()=>t.classList.remove('blink'),130)});setTimeout(blink,2000+Math.random()*3000)})();
const IMG={comics:'comics',food:'food',door:'door',agency:'agency',shop:'shop',shopnight:'shopnight',corner:'stacks',fountain:'atrium',hall:'hall'};
let curBg='black';
const CY=(x,d)=>{const yb=485+.049*(x-1175),yf=497+.151*(x-1175);return +(yb+(yf-yb)*d).toFixed(1)};
const PQ=a=>a.map(([x,d,dy=0])=>`${x},${CY(x,d)+dy}`).join(' ');
function phoneStack(){const cx=1318,cy=CY(1312,.5);return `<g><ellipse cx="${cx}" cy="${cy+7}" rx="24" ry="3.4" fill="#160806" opacity=".6" filter="url(#ovB2)"/><image href="art/ov_phones.webp" x="${cx-25}" y="${cy-15}" width="50" height="27" preserveAspectRatio="none" transform="rotate(7 ${cx} ${cy})" style="filter:brightness(.85)"/></g>`}
function atlas(){const cx=1229,cy=CY(1229,.5);return `<g><ellipse cx="${cx}" cy="${cy+8}" rx="36" ry="3.4" fill="#160806" opacity=".6" filter="url(#ovB2)"/><image href="art/ov_atlas.webp" x="${cx-38}" y="${cy-14}" width="76" height="26" preserveAspectRatio="none" transform="rotate(5 ${cx} ${cy})" style="filter:brightness(.78) sepia(.15)"/></g>`}
const PORTAL_DEFS=`<defs><filter id="ovB2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter><filter id="ovB6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="ovB20" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="ovSoft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".35"/></filter>
<linearGradient id="gScr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f3a"/><stop offset=".5" stop-color="#0c0e13"/><stop offset="1" stop-color="#1a1c22"/></linearGradient>
<linearGradient id="gPgL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8d6b0"/><stop offset=".8" stop-color="#d8c294"/><stop offset="1" stop-color="#a8895e"/></linearGradient>
<linearGradient id="gPgR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b0916a"/><stop offset=".2" stop-color="#e6d3ab"/><stop offset="1" stop-color="#f1e2bf"/></linearGradient>
<clipPath id="cCtr"><polygon points="0,0 1672,0 1672,483 1175,483 1175,941 0,941"/></clipPath>
<filter id="ovRip" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018 .045" numOctaves="2" seed="4"><animate attributeName="baseFrequency" dur="6s" values=".018 .045;.024 .03;.018 .045" repeatCount="indefinite"/></feTurbulence><feColorMatrix values="0 0 0 0 .15  0 0 0 0 .55  0 0 0 0 1  0 0 0 1.6 -.55"/></filter>
<linearGradient id="gPan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f9be8"/><stop offset=".1" stop-color="#0a1f4a"/><stop offset=".3" stop-color="#020511"/><stop offset=".7" stop-color="#020511"/><stop offset=".9" stop-color="#0a1f4a"/><stop offset="1" stop-color="#3f9be8"/></linearGradient></defs>
<style>.pt-line{stroke-dasharray:740;stroke-dashoffset:740;animation:ptTrace 1.6s .2s ease-in-out forwards}@keyframes ptTrace{to{stroke-dashoffset:0}}.pt-fill{opacity:0;animation:ptFill 1.6s 1.5s ease-out forwards}@keyframes ptFill{to{opacity:1}}.pt-glow{animation:ptPulse 2.4s ease-in-out infinite alternate}@keyframes ptPulse{from{opacity:.55}to{opacity:1}}.pt-flick{animation:ptFlick 1.8s ease-in-out infinite alternate}@keyframes ptFlick{0%{opacity:.75}40%{opacity:1}55%{opacity:.85}100%{opacity:1}}</style>`;
function portalOv(){let o='';const F=S.flags;if(!F.doorLine&&!F.doorFull)return o;
  o+=`<g clip-path="url(#cCtr)" style="mix-blend-mode:screen">`;
  if(F.doorLine&&!F.doorFull)o+=`<g class="pt-flick"><ellipse cx="1140" cy="574" rx="84" ry="14" fill="#2f8fff" opacity=".55" filter="url(#ovB6)"/><ellipse cx="1140" cy="586" rx="120" ry="20" fill="#1d5fd0" opacity=".35" filter="url(#ovB20)"/><rect x="1100" y="558.5" width="96" height="4" fill="#5cc4ff" filter="url(#ovB2)"/><rect x="1101" y="559.5" width="94" height="1.6" fill="#e6f8ff"/></g>`;
  if(F.doorFull){const edge='M1148 561 H1100 V288 H1196 V561 H1148';
    o+=`</g><g clip-path="url(#cCtr)"><g class="pt-fill"><rect x="1100" y="288" width="96" height="273" fill="url(#gPan)"/><rect x="1100" y="288" width="96" height="273" filter="url(#ovRip)" opacity=".18" style="mix-blend-mode:screen"/></g></g><g clip-path="url(#cCtr)" style="mix-blend-mode:screen">`;
    o+=`<g class="pt-fill pt-glow"><ellipse cx="1148" cy="425" rx="140" ry="220" fill="#1f6fff" opacity=".6" filter="url(#ovB20)"/><ellipse cx="1150" cy="590" rx="150" ry="26" fill="#2a86ff" opacity=".55" filter="url(#ovB20)"/><rect x="1060" y="270" width="12" height="300" fill="#3fa0ff" opacity=".25" filter="url(#ovB6)"/></g>
<path class="pt-line" d="${edge}" fill="none" stroke="#2f8fff" stroke-width="12" filter="url(#ovB6)"/><path class="pt-line" d="${edge}" fill="none" stroke="#7fd4ff" stroke-width="4"/><path class="pt-line" d="${edge}" fill="none" stroke="#f0fbff" stroke-width="1.6"/>`}
  return o+`</g>`}
function agencyOv(){const F=S.flags,parts=[];if(F.gotCam)parts.push('<ellipse cx="1187" cy="535" rx="78" ry="72"/>');if(F.gotLens)parts.push('<ellipse cx="867" cy="566" rx="70" ry="54"/>');if(F.finderTaken)parts.push('<rect x="1084" y="250" width="82" height="104" rx="18"/>');if(!parts.length)return'';
  return `<defs><filter id="ovMk" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><mask id="mAg"><g fill="#fff" filter="url(#ovMk)">${parts.join('')}</g></mask></defs><image href="art/bg_agency_empty.webp" x="0" y="0" width="1672" height="941" preserveAspectRatio="xMidYMid slice" mask="url(#mAg)"/>`}
function overlays(){let o=PORTAL_DEFS;const n=curBg==='shopnight';
  if(curBg==='agency')o+=agencyOv();
  if(n)o+=portalOv();
  if(n||curBg==='shop'){if(S.flags.atlas)o+=atlas();if(S.flags.phones)o+=phoneStack()}
  return o}
function edgeLabels(){return;const sr=stage.getBoundingClientRect();spotsEl.querySelectorAll('.spot b').forEach(l=>{l.style.transform='';const r=l.getBoundingClientRect();let d=0;if(r.left<sr.left+4)d=sr.left+4-r.left;else if(r.right>sr.right-4)d=sr.right-4-r.right;if(r.right<sr.left||r.left>sr.right)d=0;if(d)l.style.transform=`translateX(${d}px)`})}

function centerView(){stage.scrollLeft=(world.scrollWidth-stage.clientWidth)/2}
addEventListener('resize',centerView);
function drawBg(id){const changed=id&&id!==curBg;if(changed&&curBg!=='black'&&curBg&&inGame){const f=fxEl('fx','<div class="wipe"></div>',600);sfx.blip()}if(id)curBg=id;if(changed){requestAnimationFrame(centerView);if(curBg in MUSMAP)musicPlay(MUSMAP[curBg])}const im=IMG[curBg];
  if(im){bgEl.setAttribute('viewBox','0 0 1672 941');bgEl.innerHTML=DEFS+`<image href="art/bg_${im}.webp" x="0" y="0" width="1672" height="941" preserveAspectRatio="xMidYMid slice"/>`+overlays()+`<rect width="1672" height="941" fill="url(#gVig)" opacity=".5"/>`}
  else{bgEl.setAttribute('viewBox','0 0 400 300');bgEl.innerHTML=(BG[curBg]||BG.black)()}}

