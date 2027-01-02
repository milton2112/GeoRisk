// Offline diagnostic only. Never write simplified features to public data.
import {inspectGeometry} from "../../app-history-geometry.js";
const rad=Math.PI/180;
export function experiment(g,tolerance){
  const out=structuredClone(g),shape=inspectGeometry(out);
  const rings=x=>x.type==="Polygon"?x.coordinates:x.coordinates.flat();
  // Spherical trapezoids, only for relative drift on these regional samples.
  const integral=x=>rings(x).reduce((s,r)=>s+r.slice(1).reduce((sum,[x,y],i)=>
    sum+(x-r[i][0])*rad*(Math.sin(y*rad)+Math.sin(r[i][1]*rad)),0),0);
  let max=0;
  for(const r of rings(out)){
    for(let i=r.length-2;i>0&&r.length>4;i-=2){
      const [[a,b],[x,y],[c,d]]=r.slice(i-1,i+2);
      const k=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));
      const error=Math.hypot(x-a-k*(c-a),y-b-k*(d-b));
      if(error<=tolerance){max=Math.max(max,error);r.splice(i,1);}
    }
  }
  const after=inspectGeometry(out);
  if(shape.holes!==after.holes||shape.components!==after.components)throw Error("Topology");
  return {geometry:out,vertices:after.vertices,bytes:Buffer.byteLength(JSON.stringify(out)),max,drift:integral(out)/integral(g)-1};
}
