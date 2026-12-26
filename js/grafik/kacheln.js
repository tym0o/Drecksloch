/* ---------- Kacheln: viele gleiche Teile, nach Ort in Gruppen geteilt ----------
   Was hinter der Kamera oder zu weit weg liegt, wird gar nicht erst gezeichnet, und geaendert wird nur die eine Kachel */
const alleKacheln=[],kSicht=new THREE.Vector3();
class Kacheln{
  constructor(geo,mat,orte,{weite=26,schatten=false,hoch=6,max=0,duenn=false}={}){Object.assign(this,{geo,mat,max,duenn,m:[],von:[],nr:[],geoF:geo.fern||null,lodD:isTouch?40:60});const K=new Map();
    orte.forEach((o,t)=>{const s=Math.floor(o.x/weite)+','+Math.floor(o.z/weite);if(!K.has(s))K.set(s,[]);K.get(s).push(t)});
    for(const l of K.values()){const m=new THREE.InstancedMesh(geo,mat,l.length);let a=1e9,b=-1e9,c=1e9,d=-1e9;
      l.forEach((t,i)=>{this.von[t]=m;this.nr[t]=i;const o=orte[t];a=Math.min(a,o.x);b=Math.max(b,o.x);c=Math.min(c,o.z);d=Math.max(d,o.z)});
      m.boundingSphere=new THREE.Sphere(new THREE.Vector3((a+b)/2,hoch/2-1,(c+d)/2),Math.hypot(b-a,d-c)/2+hoch);m.voll=l.length;m.castShadow=schatten;m.receiveShadow=true;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;this.m.push(m);scene.add(m)}
    alleKacheln.push(this)}
  ort(t,M){const m=this.von[t];m.setMatrixAt(this.nr[t],M);m.instanceMatrix.needsUpdate=true}
  farbe(t,c){const m=this.von[t];m.setColorAt(this.nr[t],c);m.instanceColor.needsUpdate=true}
  zeig(an){for(const m of this.m)m.visible=an;this.aus=!an}
  form(g){this.geo=g;this.geoF=g.fern||null;for(const m of this.m)m.geometry=g}
  weg(){for(const m of this.m){scene.remove(m);m.dispose()}alleKacheln.splice(alleKacheln.indexOf(this),1)}
  /* Weit weg wird Gras duenner, am Ende der Sichtweite hoert es auf */
  sicht(max){if(this.aus)return;for(const m of this.m){const s=m.boundingSphere,d=kSicht.copy(s.center).distanceTo(cam.position)-s.radius;m.visible=d<max;if(this.geoF)m.geometry=d<this.lodD?this.geo:this.geoF;if(this.duenn)m.count=Math.ceil(m.voll*clamp(1.15-d/max,.12,1))}}
}
