/* ---------- Schneepass: Schneepflug am Kipper, glattes Eis ---------- */
let eisZeit=0; // wie lange das Bike schon uebers Eis rutscht
const glatt=v=>{if(map!==4||v.hoch>.3)return false;const k=cell(v.x,v.z);return k>=0&&bio[k]===8&&loose[k]<.2};
/* Das Schild steht schraeg, der Schnee fliegt nach rechts */
const pflug=new THREE.Group();pflug.visible=false;
{const s=new THREE.Group();s.rotation.y=-.34;pflug.add(s);ext([[.1,-.5],[-.02,-.3],[-.07,.05],[.04,.42],[.2,.62],[.1,.64],[-.1,.45],[-.2,.05],[-.14,-.35],[0,-.52]],3.7,M.or,s,0,0,0,.02);box(.08,.12,3.7,M.dk,s,.06,-.5,0);for(let i=-3;i<4;i++)box(.03,.9,.07,M.dk,s,-.16,0,i*.55);for(const z of [-1.8,1.8]){cyl(.02,.8,M.wh,s,.1,1,z,'y',6);box(.04,.2,.16,M.rd,s,.1,1.4,z)}box(.9,.16,.16,M.dk,pflug,-.5,-.1,-.5);box(.9,.16,.16,M.dk,pflug,-.5,-.1,.5);pflug.position.set(5.05,.62,0);shade(pflug);buendeln(pflug);BEWEGT.add(pflug);kp.root.add(pflug)}
/* Teer bleibt liegen: weder abkratzen noch zuschuetten */
function pfluegen(dt){if(map!==4){pflug.visible=false;return}pflug.visible=true;const faehrt=kp.v>.25&&kp.tilt<.1;pflug.position.y=damp(pflug.position.y,faehrt?.6:1.05,7,dt);kp.push=damp(kp.push||0,0,3,dt);if(!faehrt||!netzMein(kp))return;
  const g=kp.g,[fx,fz]=fwd(kp.yaw),rx=-fz,rz=fx;let sum=0;
  for(let s=-1.85*g;s<=1.86*g;s+=.2){let v=0;const a0=4.75*g-s*.34;for(const a of [0,.22,.44]){const k=cell(kp.x+fx*(a0+a)+rx*s,kp.z+fz*(a0+a)+rz*s);if(k<0||road[k]||sa[k]<.5||loose[k]<.05)continue;const w=cut(k,h[k]-loose[k]+.03,.5);v+=w;geraeumt(k,w)}
    if(!v)continue;sum+=v;const w=Math.random()*1.5+2.2,q=cell(kp.x+fx*(a0-.6+Math.random())+rx*w*g,kp.z+fz*(a0-.6+Math.random())+rz*w*g);if(q>=0&&!fix[q]){for(const [o,t] of [[0,.4],[1,.15],[-1,.15],[N,.15],[-N,.15]]){if(road[q+o])continue;put(q+o,v*t/(C*C),0,0,1);mob[q+o]=14}}}
  if(sum>0){kp.push=Math.min(.6,kp.push+sum*.35);for(let i=0;i<3;i++)if(Math.random()<.5+sum){const a=4.6*g,s=(.6+Math.random()*1.4)*g,x=kp.x+fx*a+rx*s,z=kp.z+fz*a+rz*s,t=2+kp.v*.5;clump(x,kp.y+.5,z,rx*t+fx*kp.v*.5,1.6+Math.random()*2,rz*t+fz*kp.v*.5,0,.07+Math.random()*.16,0,0,1)}
    if(Math.random()<.6)puff(kp.x+fx*4.8+rx*(Math.random()*3-.5),kp.y+.8,kp.z+fz*4.8+rz*(Math.random()*3-.5),1.5,0xf4f8fc,.9);crunch=Math.max(crunch,Math.min(.5,sum*2))}}
/* Es schneit: ein Punkteteppich, der mit der Kamera mitwandert */
const FLN=isTouch?500:1400,flocken=(()=>{const p=new Float32Array(FLN*3);for(let i=0;i<p.length;i++)p[i]=Math.random()*40;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{zeit:{value:0},auge:{value:new THREE.Vector3()}},vertexShader:'uniform float zeit;uniform vec3 auge;varying float a;void main(){vec3 p=position;p.y-=zeit*(1.6+fract(position.x*7.)*1.2);p.x+=sin(zeit*.7+position.z)*.6+zeit*.5;p=mod(p-auge,40.)-20.;vec4 q=modelViewMatrix*vec4(p+auge,1.);a=smoothstep(20.,12.,length(p))*smoothstep(1.,3.,-q.z);gl_PointSize=min(7.,46./-q.z);gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,a*.85*smoothstep(.5,.2,d));}'}),o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return o})();
const schneien=()=>{flocken.visible=map===4;if(map===4){flocken.material.uniforms.zeit.value=time;flocken.material.uniforms.auge.value.copy(cam.position)}};
