// Restricted regional CRS84 profile. Reject unsupported topology, never repair borders.
function requireShape(ok) {
  if (!ok) throw new Error("Unsupported historical geometry");
}
const turn = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const separated = (a,b,c,d) => Math.max(a,b)<Math.min(c,d)||Math.min(a,b)>Math.max(c,d);
function crosses(a,b,c,d) {
  if (separated(a[0],b[0],c[0],d[0])||separated(a[1],b[1],c[1],d[1])) return false;
  return turn(a,b,c)*turn(a,b,d)<=0 && turn(c,d,a)*turn(c,d,b)<=0;
}
function inside([x,y],ring) {
  let odd=false;
  for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[c,d]=ring[i];
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) odd=!odd;
  }
  return odd;
}
export function inspectGeometry(g,normalize=false){
  const polygons=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:null;
  requireShape(Array.isArray(polygons)&&polygons.length>0&&polygons.length<=64);
  let vertices=0,holes=0;
  const rings=[],bbox=[180,90,-180,-90];
  for(const poly of polygons){
    requireShape(Array.isArray(poly)&&poly.length>0&&poly.length<=64);
    holes+=poly.length-1;
    for(const [k,r] of poly.entries()){
      requireShape(Array.isArray(r)&&r.length>=4&&(vertices+=r.length)<=1200);
      let winding=0;
      const n=r.length-1;
      for(const [i,p] of r.entries()){
        requireShape(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));
        const [x,y]=p;
        requireShape(Math.abs(x)<=180&&Math.abs(y)<85);
        bbox[0]=Math.min(x,bbox[0]);bbox[1]=Math.min(y,bbox[1]);
        bbox[2]=Math.max(x,bbox[2]);bbox[3]=Math.max(y,bbox[3]);
        if(i){
          const [a,b]=r[i-1];
          requireShape((x!==a||y!==b)&&Math.abs(x-a)<180);
          winding+=a*y-b*x;
        }
      }
      requireShape(r[0][0]===r[n][0]&&r[0][1]===r[n][1]&&Math.abs(winding)>1e-10);
      if((winding>0)!==(k===0)){requireShape(normalize);r.reverse();}
      for(let i=0;i<n;i++){
        const a=r[i],b=r[i+1],c=r[(i+2)%n];
        requireShape(turn(a,b,c)!==0||(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])>0);
        for(let j=i+2;j<n;j++)if(i||j!==n-1)requireShape(!crosses(a,b,r[j],r[j+1]));
        for(const other of rings)for(let j=1;j<other.length;j++)requireShape(!crosses(a,b,other[j-1],other[j]));
      }
      if(k){
        requireShape(inside(r[0],poly[0]));
        for(const other of poly.slice(1,k))requireShape(!inside(r[0],other)&&!inside(other[0],r));
      }
      rings.push(r);
    }
  }
  const contains=(p,poly)=>inside(p,poly[0])&&!poly.slice(1).some(h=>inside(p,h));
  for(const p of polygons)for(const q of polygons)if(p!==q)requireShape(!contains(p[0][0],q));
  requireShape(bbox[2]-bbox[0]<180);
  return {bbox,vertices,holes,components:polygons.length};
}
