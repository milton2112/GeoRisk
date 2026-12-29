import fs from "node:fs";
import {performance} from "node:perf_hooks";
import {indicators,isCountrySeries} from "../../app-country-series.js";
import {tradeIndicators,tradeAsSeries,isMerchandiseTrade} from "../../app-trade-ui.js";
import {registry,table,tradeSeries} from "../../app-analytics.js";

export function spearman(pairs){
  if(pairs.length<30 || !pairs.every(p=>p.length===2 && p.every(Number.isFinite)))return null;
  const ranks=j=>{
    const a=pairs.map(p=>p[j]);
    const sorted=a.slice().sort((x,y)=>x-y);
    const mean=(a.length-1)/2;
    return a.map(x=>(sorted.indexOf(x)+sorted.lastIndexOf(x))/2-mean);
  };
  const x=ranks(0),y=ranks(1);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const denominator=Math.sqrt(dot(x,x)*dot(y,y));
  return denominator?dot(x,y)/denominator:null;
}

export function inventory(){
  const read=f=>JSON.parse(fs.readFileSync("data/"+f+".json","utf8"));
  const codes=Object.keys(read("countries_index"));
  const profiles=codes.map(code=>{
    const load=(group,validate)=>{
      const path="countries/"+group+"/"+code;
      if(!fs.existsSync("data/"+path+".json"))return null;
      const data=read(path);
      if(!validate(data,code))throw Error(path);
      return data;
    };
    const series=load("series",isCountrySeries)?.series;
    const merchandise=load("trade",isMerchandiseTrade);
    return {code,series,trade:merchandise?tradeSeries(merchandise,tradeAsSeries):null};
  });
  const catalog=registry(indicators,tradeIndicators);
  const year=2024;
  const indicatorsByYear=catalog.map(i=>{
    const all=profiles.flatMap(p=>p[i.group]?.filter(s=>s.indicator===i.id)??[]);
    const years=all.flatMap(s=>s.points.map(([y])=>y));
    const coverage=Object.fromEntries(Object.entries(Object.groupBy(years,y=>y)).map(([y,a])=>[y,a.length]));
    return {...i,consumers:["analytics",...(i.id==="MERCH.TOTAL"?[]:["series comparison"])],
      editions:[...new Set(all.map(s=>s.updated))],profiles:all.filter(s=>s.points.length).length,
      coverage,total:years.length,quality:"published series, country methods may vary",comparison:"same definition and year"};
  });
  const [x,y]=catalog.slice(2,4).map(i=>table(i,profiles,{mode:"raw",year}));
  const eligible=[],excluded=[],pairs=[];
  x.rows.forEach((r,i)=>{
    const s=y.rows[i];
    if(r.reason||s.reason){excluded.push([r.code,r.reason,s.reason]);return;}
    eligible.push(r.code);pairs.push([r.value,s.value]);
  });
  const pilots=[["ARG","BRA"],["DEU","FRA"],["USA","CHN"],["CAN","ARG","USA","DEU","FRA"]].map(ids=>({
    ids,tables:catalog.map(i=>table(i,profiles.filter(p=>ids.includes(p.code)),{mode:"delta",year,base:2019}))
  }));
  return {indicatorsByYear,profiles:codes.length,pilots,association:{year,method:"Spearman, midranks, complete pairs, descriptive only",
    indicators:[x.indicator.id,y.indicator.id],editions:[...new Set([...x.rows,...y.rows].map(r=>r.edition).filter(Boolean))],
    eligible,excluded,n:pairs.length,rho:spearman(pairs)}};
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/data-tools/analytics.js")){
  const report=inventory();
  if(process.argv.includes("--benchmark")){
    const pairs=Array.from({length:report.association.n},(_,i)=>[i%31,i]);
    const times=Array.from({length:7},()=>{
      const start=performance.now();
      for(let j=0;j<100;j++)spearman(pairs);
      return (performance.now()-start)/100;
    });
    console.error(JSON.stringify({synthetic:true,n:pairs.length,times}));
  }
  console.log(JSON.stringify(report,null,2));
}
