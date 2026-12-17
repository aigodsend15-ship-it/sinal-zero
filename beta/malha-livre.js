// Um único modelo para o passeio e a câmera nos dois bairros.
// Retângulos são definidos na planta local; só objetos altos encurtam a câmera.
import {limit} from './projecao.js?v=80ea9de2e00274';
const {abs,min,max,hypot}=Math;
export function malha({halfWidth,south,north,all,walls}){
  function expand(rect,r){
   const [x,z,u,v]=rect;
   return [min(x,u)-r,min(z,v)-r,max(x,u)+r,max(z,v)+r];
  }
  const solid=all.map(q=>expand(q,.28)),cameraSolids=walls.map(q=>expand(q,.1));
  function open(x,z){
   return abs(x)<=halfWidth&&z>=south&&z<=north&&!solid.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b)
  }
  // Slab intersection; 1 is the endpoint of a finite ray.
  function hit(A,B,boxes){
   let first=1;
   const vx=B.x-A.x,vz=B.z-A.z;
   for(const [l,t,r,b] of boxes){
     let a=0,c=1;
     if(abs(vx)<1e-7){if(A.x<l||A.x>r)continue}
     else{
       const i=(l-A.x)/vx,j=(r-A.x)/vx;
       a=max(a,min(i,j));c=min(c,max(i,j));
       if(a>c)continue;
     }
     if(abs(vz)<1e-7){if(A.z<t||A.z>b)continue}
     else{
       const i=(t-A.z)/vz,j=(b-A.z)/vz;
       a=max(a,min(i,j));c=min(c,max(i,j));
     }
     if(a<=c)first=min(first,a)
   }
   return first;
  }
  function canSee(p,q){return hit(p,q,cameraSolids)>=1}
  function boom(p){
   const d=4.6,q={x:p.x-d*Math.sin(p.yaw),z:p.z-d*Math.cos(p.yaw)};
   const t=hit(p,q,cameraSolids);
   return t*d<2.15?0:t*d;
  }
  function move(p,dx,dz){
   const x=limit(p.x+dx,-halfWidth,halfWidth),z=limit(p.z+dz,south,north);
   if(open(x,p.z))p.x=x;
   if(open(p.x,z))p.z=z;
  }
  const nodes=[];
  for(const rect of solid){
   const [x,z,u,v]=expand(rect,.106);
   for(const a of [x,u])for(const b of [z,v])if(open(a,b))nodes.push({x:a,z:b})
  }
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),free=(a,b)=>hit(a,b,solid)>=1;
  const roads=nodes.map(a=>nodes.map(b=>free(a,b)?dist(a,b):Infinity));
  function route(p,q){
   if(!open(q.x,q.z))return [];
   if(free(p,q))return [q];
   // Visibility graph over safe obstacle corners; the graph is built once.
   const costs=nodes.map(a=>free(p,a)?dist(p,a):Infinity);
   const prev=nodes.map(()=>-1),done=new Set();
   let best=Infinity,last=-1;
   while(true){
     let i=-1,m=best;
     for(let j=0;j<nodes.length;j++)if(!done.has(j)&&costs[j]<m){m=costs[j];i=j}
     if(i===-1)break;
     done.add(i);
     if(free(nodes[i],q)&&m+dist(nodes[i],q)<best){best=m+dist(nodes[i],q);last=i}
     for(let j=0;j<nodes.length;j++){
       const cost=m+roads[i][j];
       if(cost<costs[j]){costs[j]=cost;prev[j]=i}
     }
   }
   if(last===-1)return [];
   const path=[q];
   for(let j=last;j!==-1;j=prev[j])path.unshift(nodes[j]);
   return path;
  }
  return {open,canSee,boom,move,route};
}
