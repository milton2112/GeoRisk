export const key = "geo-risk-learning";
export const empty = () => ({version:1, history:[], active:null});
export const modes = ["practice","theme","exam","review"];

export function parseProgress(raw) {
  if (typeof raw !== "string" || raw.length > 180000) throw Error("Size");
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.history) || data.history.length > 20) throw Error("Schema");
  function session(record, complete) {
    const {ids, answers, mode, date, feedback} = record;
    if (!modes.includes(mode) || !Number.isSafeInteger(date) || date<0 || date>8640000000000000 ||
        !Array.isArray(ids) || !ids.length || ids.length>20 || new Set(ids).size!==ids.length ||
        !ids.every(id=>typeof id==="string" && /^[a-zA-Z0-9.:-]{1,140}$/.test(id)) ||
        !Array.isArray(answers) || !answers.every(value=>typeof value==="boolean") ||
        answers.length>ids.length || typeof feedback!=="boolean" || (feedback && !answers.length) ||
        (complete && answers.length!==ids.length) || (!complete && !feedback && answers.length===ids.length)) throw Error("Session");
    return {ids, answers, mode, date, feedback};
  }
  return {version:1,history:data.history.map(row=>session(row,true)),active:data.active===null?null:session(data.active,false)};
}

export function statistics(progress) {
  const scores = new Map();
  for (const session of [...progress.history,progress.active].filter(Boolean)) {
    session.answers.forEach((ok,i)=>{
      const id = session.ids[i];
      const score = scores.get(id) || {total:0,correct:0};
      score.total++;
      score.correct += Number(ok);
      score.review = !ok;
      scores.set(id,score);
    });
  }
  return scores;
}

export function choose(items, scores, {area, level, mode, topic, count}) {
  const candidates = items.filter(item=>(!area || item.area===area) && (!level || String(item.level)===level) &&
    (mode!=="theme" || item.topic===topic) && (mode!=="review" || scores.get(item.id)?.review));
  const attempts = item=>scores.get(item.id)?.total || 0;
  candidates.sort((a,b)=>attempts(a)-attempts(b));
  const groups = new Map();
  for (const item of candidates) {
    if (!groups.has(item.topic)) groups.set(item.topic,[]);
    groups.get(item.topic).push(item);
  }
  const selected = [];
  while (selected.length < Math.min(count,candidates.length,20)) {
    for (const group of groups.values()) {
      if (group.length && selected.length<count) selected.push(group.shift().id);
    }
  }
  return selected;
}
