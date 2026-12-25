// Learning rules use stable keys for both languages and never depend on the viewer.
export const resources = ["history/catalog", "countries/ESP", "countries/GBR",
  "countries/series/ARG", "countries/series/BRA", "countries/trade/ARG", "countries/trade/ARG-BRA"];
const places = {
  ARG: ["Argentina", "Argentina", "Buenos Aires", "Buenos Aires", "America"],
  BRA: ["Brasil", "Brazil", "Brasilia", "Brasília", "America"],
  CHL: ["Chile", "Chile", "Santiago", "Santiago", "America"],
  URY: ["Uruguay", "Uruguay", "Montevideo", "Montevideo", "America"],
  ESP: ["España", "Spain", "Madrid", "Madrid", "Europe"],
  PRT: ["Portugal", "Portugal", "Lisboa", "Lisbon", "Europe"],
  FRA: ["Francia", "France", "Paris", "Paris", "Europe"],
  GBR: ["Reino Unido", "United Kingdom", "Londres", "London", "Europe"]
};
const indicators = {
  "SP.POP.TOTL": ["población", "population", "personas", "people"],
  "NY.GDP.MKTP.CD": ["PIB", "GDP", "USD corrientes", "current USD"],
  "NY.GDP.PCAP.CD": ["PIB por habitante", "GDP per capita", "USD corrientes", "current USD"],
  "SP.DYN.LE00.IN": ["esperanza de vida", "life expectancy", "años", "years"]
};
const usable = row => row && !row.provisional && !row.contradictory && !row.uncertain;
function exactDate(date) {
  const d = date?.start;
  if (date?.kind !== "point" || !usable(date) || !usable(d) || d.approximate || date.approximate ||
      ![d.year,d.month,d.day].every(Number.isInteger)) return;
  const value = new Date(Date.UTC(d.year, d.month - 1, d.day));
  if (value.getUTCFullYear() === d.year && value.getUTCMonth()+1 === d.month && value.getUTCDate() === d.day)
    return value.toISOString().slice(0,10);
}
function valueAt(series, year) {
  const points = series.points?.filter(p => p[0] === year);
  if (points?.length === 1 && Number.isFinite(points[0][1])) return points[0][1];
}
export function orderedOptions(item) {
  const keys = Object.keys(item.options);
  const seed = [...item.id].reduce((n,c)=>n+c.charCodeAt(0),0);
  const offset = item.type==="order" ? 1+seed%(keys.length-1) : seed%keys.length;
  return keys.slice(offset).concat(keys.slice(0,offset));
}

export function evaluateAnswer(item, order) {
  if (order.length < item.answer.length) return null;
  return order.length === item.answer.length && item.answer.every((key,i)=>key===order[i]);
}

export function generate(index, data, language) {
  const en = language === "en";
  const t = (es, eng) => en ? eng : es;
  const activities = [];
  const name = code => places[code][Number(en)];
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const truth = {yes:t("Verdadero","True"), no:t("Falso","False")};
  function add(item) {
    const keys = Object.keys(item.options);
    const labels = Object.values(item.options);
    if (keys.length < 2 || labels.some(label => !label) || new Set(labels).size !== keys.length ||
        !item.answer.every(key => keys.includes(key)) || !item.explanation || !item.sources.length) return;
    activities.push({schema:1, origin:"rule", precision:"snapshot", date:"2.0.1", requires:[], ...item});
  }
  const valid = Object.keys(places).filter(code => {
    const entry = index[code];
    return usable(entry) && entry.continent === places[code][4] && usable(entry.general?.capital) &&
      entry.general.capital.name === places[code][2];
  });
  for (const code of valid) {
    const region = places[code][4];
    const peers = valid.filter(other => places[other][4] === region);
    const continent = region === "America" ? t("América","the Americas") : t("Europa","Europe");
    const capital = key => places[key][2 + Number(en)];
    const base = {area:"geo", codes:[code], requires:["countries_index"], answer:[code],
      sources:[["GeoRisk · "+code, "./data/countries_index.json"]],
      explanation:t(name(code)+" se ubica en "+continent+". Su capital es "+capital(code)+".",
        name(code)+" is in "+continent+". Its capital is "+capital(code)+".")};
    add({...base, id:"capital:"+code, type:"choice", level:1, topic:"capital",
      prompt:t("¿Cuál es la capital de "+name(code)+"?", "What is the capital of "+name(code)+"?"),
      options:Object.fromEntries(peers.map(key=>[key,capital(key)]))});
    add({...base, id:"locate:"+code, type:"map", level:2, topic:"location",
      prompt:t("Localizá el país de "+continent+" cuya capital es "+capital(code)+".",
        "Locate the country in "+continent+" whose capital is "+capital(code)+"."),
      options:Object.fromEntries(peers.map(key=>[key,name(key)]))});
  }
  const catalog = data["history/catalog"];
  const events = new Map();
  for (const event of Array.isArray(catalog?.events) ? catalog.events : []) {
    if (!usable(event) || !Array.isArray(event.sources) || !Array.isArray(event.entities) ||
        !Array.isArray(event.countries) || !Array.isArray(catalog.entities) || !catalog.sources) continue;
    const date = exactDate(event.date);
    const sources = event.sources?.map(key=>catalog.sources[key]);
    if (!date || !sources.length || !sources.every(s=>usable(s) && s.label && s.url?.startsWith("https://")) ||
        !["es","en"].every(lang=>event.title?.[lang] && event.context?.[lang]) ||
        !event.entities.every(id=>catalog.entities.some(e=>e.id===id))) continue;
    events.set(event.id,{...event, date, links:sources.map(s=>[s.label,s.url])});
  }
  for (const ids of [["treaty-paris-1783","may-revolution","tucuman-declaration"],
    ["czechoslovak-foundation","gdr-foundation","berlin-wall-opening"],
    ["berlin-wall-opening","volkskammer-election","czechoslovak-dissolution"]]) {
    const rows = ids.map(id=>events.get(id));
    if (!rows.every(Boolean) || new Set(rows.map(e=>e.date)).size !== rows.length) continue;
    rows.sort((a,b)=>a.date.localeCompare(b.date));
    const context = rows.flatMap(e=>e.links);
    const base = {area:"history", requires:["history/catalog"], codes:rows[0].countries, event:rows[0].id,
      entities:[...new Set(rows.flatMap(e=>e.entities))], precision:"day", sources:context, date:rows.map(e=>e.date).join(" · "),
      options:Object.fromEntries(rows.map(e=>[e.id,e.title[language]])),
      explanation:rows.map(e=>e.date+" · "+e.context[language]).join(" ")};
    add({...base,id:"order:"+ids.join(":"),topic:"timeline",type:"order",level:3,
      prompt:t("Ordená del más antiguo al más reciente.","Arrange from earliest to latest."),answer:rows.map(e=>e.id)});
    add({...base,id:"event:"+ids.join(":"),topic:"events",type:"choice",level:1,
      prompt:t("¿Qué ocurrió el ","What happened on ")+rows[1].date+"?",answer:[rows[1].id],event:rows[1].id});
  }
  const seriesPaths = ["countries/series/ARG","countries/series/BRA"];
  for (const [indicator, labels] of Object.entries(indicators)) {
    const series = seriesPaths.map(path=>{
      const payload = data[path];
      const matches = Array.isArray(payload?.series) ? payload.series.filter(s=>s?.indicator===indicator) : [];
      if (usable(payload) && path.endsWith("/"+payload.code) && matches.length===1 && usable(matches[0]) &&
          Array.isArray(matches[0].points) && matches[0].points.every(Array.isArray)) return matches[0];
    });
    if (!series.every(Boolean) || series[0].unit !== series[1].unit) continue;
    const values = series.map(s=>valueAt(s,2023));
    if (!values.every(Number.isFinite) || number.format(values[0])===number.format(values[1])) continue;
    const metric = labels[Number(en)];
    const unit = labels[2+Number(en)];
    const codes = ["ARG","BRA"];
    const detail = codes.map((c,i)=>name(c)+" · "+number.format(values[i])+" "+unit).join(" / ");
    add({id:"compare:"+indicator+":ARG:BRA:2023",area:"economy",topic:"compare",type:"comparison",level:2,
      codes, requires:seriesPaths, date:"2023", precision:"year",indicator,unit,
      prompt:t("¿Qué país tuvo un valor mayor en ", "Which country had the higher value for ")+metric+" (2023, "+unit+")?",
      options:{ARG:name("ARG"),BRA:name("BRA")},answer:[values[0]>values[1]?"ARG":"BRA"],
      explanation:detail+". "+t("Se compara el mismo indicador en el mismo año.","Both values use the same indicator and year."),
      sources:[["World Bank · "+indicator,"https://data.worldbank.org/indicator/"+indicator]]});
  }
  const trade = data["countries/trade/ARG"];
  if (usable(trade) && Array.isArray(trade.rows) && trade.rows.every(Array.isArray) &&
      trade.code==="ARG" && trade.currency==="USD" && trade.unit==="current USD" &&
      trade.source==="WTO via World Development Indicators") {
    for (const year of [2022,2023,2024]) {
      const rows = trade.rows.filter(row=>row[0]===year);
      if (rows.length!==1) continue;
      const [,x,m] = rows[0];
      if (![x,m].every(Number.isFinite) || x===m) continue;
      add({id:"balance:ARG:"+year,area:"economy",topic:"trade",type:"table",level:3, codes:["ARG","BRA"],
        requires:["countries/trade/ARG"],date:String(year),precision:"year",unit:"USD",
        prompt:t("¿Qué muestra la balanza de mercancías de Argentina?", "What does Argentina’s merchandise balance show?"),
        table:[[t("Exportaciones","Exports"),number.format(x)],[t("Importaciones","Imports"),number.format(m)]],
        options:{positive:t("Superávit","Surplus"),negative:t("Déficit","Deficit")},answer:[x>m?"positive":"negative"],
        explanation:t("Exportaciones menos importaciones","Exports minus imports")+" = "+number.format(x-m)+" USD.",
        sources:["TX.VAL.MRCH.CD.WT","TM.VAL.MRCH.CD.WT"].map(key=>["WTO · "+key,"https://data.worldbank.org/indicator/"+key])});
    }
  }
  const bilateral = data["countries/trade/ARG-BRA"];
  if (usable(bilateral) && bilateral.reporter==="ARG" && bilateral.partner==="BRA" &&
      bilateral.url?.startsWith("https://biblioteca.indec.gob.ar/") && bilateral.exportsValuation==="FOB" && bilateral.importsValuation==="CIF") {
    add({id:"bilateral:reporter:ARG:BRA",area:"politics",topic:"bilateral",type:"choice",level:3,origin:"curated",
      codes:["ARG","BRA"],requires:["countries/trade/ARG-BRA"],date:"2026-02",precision:"month",
      prompt:t("En el informe de INDEC sobre comercio con Brasil, ¿qué representan las importaciones CIF de Argentina?",
        "In INDEC’s report on trade with Brazil, what do Argentina’s CIF imports represent?"),
      options:{inbound:t("Compras argentinas a Brasil","Argentina’s purchases from Brazil"),
        outbound:t("Ventas argentinas a Brasil","Argentina’s sales to Brazil"),
        total:t("Intercambio total en ambos sentidos","Total two-way trade")},answer:["inbound"],
      explanation:t("Argentina es el país informante. Registra las entradas como importaciones CIF y las salidas como exportaciones FOB.",
        "Argentina is the reporter. It records incoming goods as CIF imports and outgoing goods as FOB exports."),
      sources:[["INDEC · 3.1.6",bilateral.url]]});
  }
  for (const code of ["ESP","GBR"]) {
    const path = "countries/"+code;
    const organizations = data[path]?.politics?.organizations;
    if (!Array.isArray(organizations)) continue;
    const matches = organizations.filter(o=>o?.id==="EU");
    const org = matches?.[0];
    if (matches?.length!==1 || !usable(org) || !org.source?.startsWith("https://european-union.europa.eu/") ||
        org.membershipType!=="member" || !org.startOn || !(org.startOn<=org.verifiedOn) ||
        (org.endOn && !(org.startOn<org.endOn && org.endOn<=org.verifiedOn)) ||
        org.status!==(org.endOn?"historical":"current")) continue;
    add({id:"EU:"+code+":"+org.verifiedOn,area:"politics",topic:"membership",type:"boolean",level:2,
      codes:[code],requires:[path],precision:"day",date:org.verifiedOn,
      prompt:t(name(code)+" era miembro de la UE el ",name(code)+" was an EU member on ")+org.verifiedOn+".",
      options:truth,answer:[org.endOn?"no":"yes"],sources:[["EU",org.source]],
      explanation:t("El registro distingue la UE de las comunidades anteriores. Período en la UE",
        "The record distinguishes the EU from earlier communities. EU membership period")+" · "+org.startOn+" – "+(org.endOn||org.verifiedOn)});
  }
  add({id:"radar:coverage",area:"politics",topic:"risk",type:"boolean",level:1,origin:"curated",codes:[],
    prompt:t("En el observatorio, un indicador ausente equivale a riesgo cero.","In the observatory, a missing indicator means zero risk."),
    options:truth,answer:["no"],sources:[["GeoRisk · "+t("Guía","Guide"),"./USER_GUIDE.md"]],
    explanation:t("Un dato ausente limita la cobertura. Revisá las dimensiones disponibles antes de comparar perfiles.",
      "A missing value limits coverage. Check the available dimensions before comparing profiles.")});
  if (["ARG","BRA","ESP","PRT"].every(code=>valid.includes(code))) {
    add({id:"regions:ARG:BRA:ESP:PRT",area:"geo",topic:"location",level:3,type:"choice",
      codes:["ARG","BRA","ESP","PRT"],requires:["countries_index"],sources:[["GeoRisk","./data/countries_index.json"]],
      prompt:t("¿Qué par de capitales corresponde a países de continentes distintos?",
        "Which capitals belong to countries on different continents?"),
      options:{cross:"Buenos Aires · Madrid",america:"Buenos Aires · "+places.BRA[2+Number(en)],europe:t("Madrid · Lisboa","Madrid · Lisbon")},
      answer:["cross"],explanation:t("Argentina y Brasil están en América. España y Portugal están en Europa.",
        "Argentina and Brazil are in the Americas. Spain and Portugal are in Europe.")});
  }
  const founding = events.get("gdr-foundation");
  if (founding?.entities.includes("german-democratic-republic")) {
    const entities = catalog.entities.filter(e=>e.type==="state" && e.name?.[language]);
    add({id:"state:gdr-foundation",area:"history",topic:"events",level:2,type:"choice",
      codes:founding.countries,event:founding.id,requires:["history/catalog"],sources:founding.links,
      date:founding.date,precision:"day",prompt:t("¿Qué Estado se fundó el ","Which state was founded on ")+founding.date+"?",
      options:Object.fromEntries(entities.map(e=>[e.id,e.name[language]])),answer:["german-democratic-republic"],
      explanation:founding.context[language]});
  }
  if (activities.some(item=>item.indicator==="NY.GDP.PCAP.CD")) {
    add({id:"concept:gdp-pc",area:"economy",topic:"compare",level:1,type:"choice",origin:"curated",
      codes:["ARG","BRA"],requires:seriesPaths,date:"2023",precision:"year",
      prompt:t("¿Qué indicador divide el PIB por la población?","Which indicator divides GDP by population?"),
      options:{total:t("PIB total","Total GDP"),pc:t("PIB por habitante","GDP per capita")},
      answer:["pc"],explanation:t("El cociente permite comparar economías de distinto tamaño demográfico. No describe la distribución del ingreso.",
        "The ratio accounts for population size. It does not describe income distribution."),
      sources:[["World Bank · NY.GDP.PCAP.CD","https://data.worldbank.org/indicator/NY.GDP.PCAP.CD"]]});
  }
  // Only dated, documented points from the two teaching itineraries.
  for (const [key,other] of [["tucuman-declaration","may-revolution"],["volkskammer-election","berlin-wall-opening"]]) {
    const row=events.get(key), peer=events.get(other);
    if (!row || !peer || row.date===peer.date) continue;
    add({id:"date:"+key,area:"history",topic:"events",level:2,type:"choice",
      codes:row.countries,event:key,requires:["history/catalog"],sources:[...row.links,...peer.links],
      date:row.date,precision:"day",prompt:t("Elegí la fecha de este hecho","Choose the date of this event")+" · "+row.title[language],
      options:{[key]:row.date,[other]:peer.date},answer:[key],explanation:row.date+" · "+row.context[language]});
  }
  return activities;
}
