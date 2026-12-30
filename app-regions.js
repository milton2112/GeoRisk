// Method 1. Membership is a fixed snapshot, independent of observation years.
const continents={
  America:"América",Europe:"Europa",Asia:"Asia",Oceania:"Oceanía",Africa:"África",Antarctica:"Antártida"
};
export function groups(profiles,index){
  const codes=Object.keys(profiles).sort();
  const geographic=(id,es,en,members)=>({id,es,en,kind:"geography",members,
    source:"GeoRisk 2.2.0 · countries_index",asOf:null});
  const list=[geographic("South","América del Sur · 12 países","South America · 12 countries",
    "ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN".split(" ")),
    {id:"M49-005",es:"América del Sur · M49 005",en:"South America · M49 005",kind:"statistical",
      members:"ARG BOL BVT BRA CHL COL ECU FLK GUF GUY PRY PER SGS SUR URY VEN".split(" "),
      source:"UNSD M49 · https://unstats.un.org/unsd/methodology/m49/",asOf:"2026-12-29"},
    ...Object.entries(continents).map(([id,es])=>geographic(id,es,id,codes.filter(k=>profiles[k].continent===id))),
    geographic("All","Todos los perfiles","All profiles",codes)];
  for(const id of ["EU","MERCOSUR","ASEAN","NATO"]){
    const entries=index.records.filter(r=>r.type==="membership" && r.to===id);
    const members=entries.filter(r=>r.status==="member").map(r=>r.from).sort();
    if(!members.length || entries.some(r=>!r.asOf||r.asOf!==entries[0].asOf))throw Error("Mixed snapshots");
    const {es,en,kind}=index.entities.get(id);
    list.push({id,es,en,kind,members,asOf:entries[0].asOf,source:entries[0].sources[0].url,entries});
  }
  return list;
}
export function overlap(a,b){
  const left=new Set(a),right=new Set(b);
  return {shared:[...left].filter(x=>right.has(x)),union:[...new Set([...a,...b])],
    onlyA:[...left].filter(x=>!right.has(x)),onlyB:[...right].filter(x=>!left.has(x))};
}
export function distribution(values){
  if(!values.length || !values.every(Number.isFinite))return null;
  const v=values.slice().sort((a,b)=>a-b);
  const q=f=>{
    const p=(v.length-1)*f,i=Math.floor(p),r=p-i;
    return v[i]*(1-r)+v[Math.ceil(p)]*r;
  };
  return {min:v[0],q1:q(.25),median:q(.5),q3:q(.75),max:v.at(-1),iqr:q(.75)-q(.25)};
}
const finite=n=>Number.isFinite(n)?n:null;
const sum=values=>values.length?finite(values.reduce((a,b)=>a+b,0)):null;
const parent={GUF:"FRA",FLK:"GBR",BMU:"GBR",GRL:"DNK",PRI:"USA",ATF:"FRA"};
const pc="NY.GDP.PCAP.CD",life="SP.DYN.LE00.IN",pop="SP.POP.TOTL",gdp="NY.GDP.MKTP.CD";

// Read national observations through 10B. Never apply the mean of per-capita values.
export function study(group,profiles,catalog,analytics,{indicators,base,year,cohort}){
  const members=[...new Set(group.members)];
  if(!members.length||members.length>183||!Number.isInteger(base)||!Number.isInteger(year)||base>=year ||
    !["available","fixed","common"].includes(cohort))throw Error("Invalid study");
  const byCode=new Map(profiles.map(p=>[p.code,p]));
  const selected=members.map(code=>byCode.get(code)||{code});
  const descriptors=catalog.filter(i=>indicators.includes(i.id));
  if(!descriptors.length||descriptors.length!==indicators.length)throw Error("Unknown indicator");
  const allowed=new Set([pop,gdp,pc,life,"MERCH.BALANCE","MERCH.TOTAL","TX.VAL.MRCH.CD.WT","TM.VAL.MRCH.CD.WT"]);
  if(descriptors.some(i=>!allowed.has(i.id)))throw Error("No aggregation rule");
  const cuts=[base,year].map(y=>{
    const inputs=new Map();
    function rows(id){
      if(!inputs.has(id)){
        const i=catalog.find(x=>x.id===id);
        const data=analytics.table(i,selected,{year:y,mode:"raw"}).rows;
        const editions=new Set(data.filter(r=>!r.reason).map(r=>r.edition));
        inputs.set(id,data.map((r,j)=>{
          const stored=selected[j][i.group]?.find(s=>s.indicator===id);
          const mismatch=stored && ["unit","source","currency","method"].some(k=>k in stored && stored[k]!==i[k]);
          const reason=!byCode.has(r.code)?"profile":r.reason||(!Number.isFinite(r.value)?"invalid":
            mismatch||editions.size>1?"incompatible":members.includes(parent[r.code])?"territory":"");
          return {value:r.value,edition:r.edition,reason};
        }));
      }
      return inputs.get(id);
    }
    return descriptors.map(i=>({year:y,indicator:i,rows:members.map((code,j)=>{
      const input=rows(i.id)[j];
      if(i.id!==pc)return {code,...input};
      const n=rows(gdp)[j],d=rows(pop)[j];
      const reason=n.reason||d.reason||(n.edition!==d.edition?"incompatible":d.value<=0?"denominator":"");
      const value=reason?null:finite(n.value/d.value);
      return {code,reported:input.value,value,numerator:n.value,denominator:d.value,edition:n.edition,
        populationEdition:d.edition,reason:reason||(value===null?"invalid":"")};
    })}));
  });
  const blocked=descriptors.map((_,i)=>members.map((_,j)=>cuts.some(c=>c[i].rows[j].reason)));
  const common=members.map((_,j)=>blocked.some(set=>set[j]));
  for(const cut of cuts)cut.forEach((cell,i)=>{
    for(const [j,r] of cell.rows.entries()){
      if(!r.reason && (cohort==="fixed"&&blocked[i][j] || cohort==="common"&&common[j]))r.reason="cohort";
    }
    const id=cell.indicator.id;
    const included=cell.rows.filter(r=>!r.reason);
    const values=included.map(r=>r.value);
    const stats=distribution(values);
    let value=sum(values),method="sum";
    if(id===pc){
      method="sumGDP/sumPopulation";
      cell.numerator=sum(included.map(r=>r.numerator));
      cell.denominator=sum(included.map(r=>r.denominator));
      value=cell.denominator>0 && cell.numerator!==null?finite(cell.numerator/cell.denominator):null;
    }else if(id===life){method="median";value=stats?.median??null;}
    const total=members.length,count=included.length;
    if(method==="sum" && id!=="MERCH.BALANCE" && value>0 && values.every(n=>n>=0)){
      for(const r of included)r.share=100*(r.value/value);
      if(count===total && count>=3)cell.largestShare=Math.max(...included.map(r=>r.share));
    }
    Object.assign(cell,{method,value,stats,total,count,profiles:members.filter(k=>byCode.has(k)).length,
      observed:cell.rows.filter(r=>Number.isFinite(r.value)).length,coverage:100*count/total,partial:count<total});
  });
  return descriptors.map((i,j)=>{
    const first=cuts[0][j],last=cuts[1][j];
    const valid=cell=>cell.rows.filter(r=>!r.reason).map(r=>r.code);
    const {onlyA:left,onlyB:entered}=overlap(valid(first),valid(last));
    const editions=cell=>cell.rows.find(r=>!r.reason)?.edition;
    const comparable=!left.length&&!entered.length&&first.count>0&&editions(first)===editions(last);
    const change=mode=>comparable?analytics.transform(mode,last.value,first.value):null;
    return {first,last,entered,left,delta:change("delta"),percent:i.modes.includes("change")?change("change"):null,
      base100:i.modes.includes("base100")?change("base100"):null};
  });
}

export function context(index,a,b=[]){
  const codes=new Set([...a,...b]),events=new Map(),edges=[];
  for(const r of index.records){
    if(!codes.has(r.from)&&!codes.has(r.to))continue;
    if(r.type==="history"||r.type==="conflict"){
      if(!events.has(r.to))events.set(r.to,{event:index.entities.get(r.to),references:[]});
      events.get(r.to).references.push(r);
    }else edges.push(r);
  }
  return {edges,events:[...events.values()]};
}
