/* ---------- Karte 10: Grauhausen, die Abriss-Stadt ----------
   Eine fast platte, heruntergekommene Stadt. Straßen (STRASSEN) und Bauplätze (PLAETZE) sind Rechtecke, darum liegen sie hier an einer Stelle: Gelände, Häuserzeilen, Markierungen und Laternen lesen sie alle.
   Straßen und Gehwege sind fest (fix), da gräbt keiner. Was in den Plätzen steht, sagt ALTBAU in altbau.js, was dahin gebaut wird, PROJ in neubau.js.
   Gespeichert wird wie überall nur der Unterschied zum Urgelände: Zahlen hier nicht mehr ändern */
const STRASSEN=[ // x0, z0, x1, z1 und wie sie heißen
  [6,-14,14,232,'Hauptstraße'],[6,262,14,318,'Hauptstraße'],[-62,10,6,18,'Schrottweg'],[14,10,74,18,'Schrottweg'],[-100,72,6,79,'Omaweg'],[14,72,100,79,'Omaweg'],
  [-107,72,-100,219,'Westring'],[100,72,107,219,'Ostring'],[-100,142,6,149,'Schichtwechsel'],[14,142,100,149,'Schichtwechsel'],[-100,212,6,219,'Am Fluss'],[14,212,100,219,'Am Fluss'],[-60,284,6,291,'Drüben'],[14,284,90,291,'Drüben']];
/* Name: Mitte x, z, halbe Breite, halbe Tiefe */
const PLAETZE={oma:[-19,55.5,15,13],turm:[45,46,15,15],fabrik:[-51,110.5,38,26],platte:[56,110.5,30,17],amt:[-40,180.5,21,21],kuehl:[60,180.5,25,25],recycling:[-72,34,25,15],park:[64,30,14,9],garagen:[-32,272,18,8]};
/* Freie Bauplätze (bauplatz.js), 20 mal 20 m */
const BPL=[ // Mitte x, z, Vierteldrehung (0: vorn ist +z, 2: vorn ist -z), wo der Baukran steht
  {id:'bp1',x:-36.2,z:31,dr:2,ort:'Schrottweg 2',wer:'Familie Kiesel',kran:[-45.4,44]},
  {id:'bp2',x:-15.4,z:31,dr:2,ort:'Schrottweg 4',wer:'Familie Schaufler',kran:[-6.4,43.8]},
  {id:'bp3',x:-89,z:59,dr:0,ort:'Omaweg 1',wer:'Familie Mörtel',kran:[-94.4,46]},
  {id:'bp4',x:-68,z:59,dr:0,ort:'Omaweg 3',wer:'Familie Ziegler',kran:[-55,54]},
  {id:'bp5',x:-36.2,z:-3,dr:0,ort:'Schrottweg 1',wer:'Familie Lehmann',kran:[-49.2,-5]},
  {id:'bp6',x:-15.4,z:-3,dr:0,ort:'Schrottweg 3',wer:'Familie Dübel',kran:[-2.6,-5]}],BP_R=10,BP_N=3; // BP_N: Schritte vor den Fuhren
const bpAuf0=(x,z,m=0)=>BPL.some(p=>Math.abs(x-p.x)<BP_R+m&&Math.abs(z-p.z)<BP_R+m);
const FLUSSX=x=>247+3.5*Math.sin(x*.026+.6)*smooth(16,50,Math.abs(x-10)); // an der Brücke gerade
const strasseBei=(x,z,m=0)=>STRASSEN.some(s=>x>s[0]-m&&x<s[2]+m&&z>s[1]-m&&z<s[3]+m),platzBei=(x,z,m=0)=>{for(const k in PLAETZE){const p=PLAETZE[k];if(Math.abs(x-p[0])<p[2]+m&&Math.abs(z-p[1])<p[3]+m)return k}return''};
const inStadt=(x,z)=>Math.abs(x)<112&&z>-14&&z<228||Math.abs(x)<96&&z>260&&z<320;
const GEHWEG=2.2;
WD[10]={s:310,rand:13,y:(x,z,n1,n2)=>{const d=Math.max(Math.abs(x)-124,2-z,z-326);return 1+smooth(0,30,d)*(n1*3+n2*1.1-.4)},berge:[{x:-150,z:330,r:62,h:20,p:1,s:14},{x:160,z:300,r:56,h:17,p:1,s:71}],
  seen:{},fluss:[{m:FLUSSX,b:7.5,u:15,bett:-3.2,lv:-.9,furt:[-88]}],lager:{x:-80,z:22.5,y:1,name:'Recyclinghof'},wege:()=>[[[-60,287,1],[-88,276,1],[-88,214,1]],[[10,316,1],[14,345,1.6]]],brocken:()=>[],adern:[],
  nach(){for(const k in PLAETZE){const [x,z,a,b]=PLAETZE[k];feld(x,z,Math.max(a,b)+2,(i,p,q)=>{if(Math.abs(p-x)<=a&&Math.abs(q-z)<=b){h0[i]=1;if(k==='recycling'){pfad[i]=1;bio[i]=4;fix[i]=1;comp[i]=1}else pfad[i]=2}})}
    for(const s of STRASSEN){const g=GEHWEG+.8,cx=(s[0]+s[2])/2,cz=(s[1]+s[3])/2;feld(cx,cz,Math.max(s[2]-s[0],s[3]-s[1])/2+g+1,(k,x,z)=>{const d=Math.max(s[0]-x,x-s[2],s[1]-z,z-s[3]);if(d>g||z<-13.9||wl[k]>-50)return;const y=1;
      if(d<=0){h0[k]=y;road[k]=1;bio[k]=0;fix[k]=1;pfad[k]=1;comp[k]=1}else if(d<=GEHWEG&&!road[k]){h0[k]=y+.12;bio[k]=4;fix[k]=1;pfad[k]=1}else if(!fix[k])h0[k]=lerp(h0[k],y,.7)})}
    /* Vom Bauhof hoch: breite Zufahrt vor dem Tor */
    feld(4,-19,24,(k,x,z)=>{if(z<-25||z>-13.6||x<-10||x>18)return;const t=smooth(-24.5,-14.5,z);if(x>lerp(-7,5.6,t)&&x<14.4){h0[k]=t;road[k]=1;bio[k]=0;fix[k]=1;pfad[k]=1;comp[k]=1}})},
  /* nach dem Boden: Asphalt ist glatt, auf den Plätzen wächst nur ein bisschen was */
  ende(){for(let k=0;k<NN;k++){if(road[k]||fix[k]){wild[k]=0;comp[k]=1;uneb[k]=0}else if(bpAuf0(-H+k%N*C,Z0+(k/N|0)*C)){const x=-H+k%N*C,z=Z0+(k/N|0)*C;pfad[k]=2;uneb[k]*=.3;wild[k]=.75*smooth(.45,.68,nz(x*.21+9,z*.21))}else if(pfad[k]===2){uneb[k]*=.25;const x=-H+k%N*C,z=Z0+(k/N|0)*C;const p=PLAETZE[platzBei(x,z)];wild[k]=p?.7*smooth(.6,.75,nz(x*.13+4,z*.13))*smooth(.72,.9,Math.max(Math.abs(x-p[0])/p[2],Math.abs(z-p[1])/p[3])):0}else if(!bio[k]&&wild[k]<1&&Math.abs(-H+k%N*C+80)<16&&Math.abs(Z0+(k/N|0)*C-15)<9)wild[k]=1}}};
