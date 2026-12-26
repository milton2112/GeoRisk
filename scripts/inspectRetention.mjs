import { readFile, writeFile } from 'node:fs/promises';

const directory = '.cache/cycle9b/retention';
const outcomes = {};
function readGraph(graph) {
  const { nodes, edges, strings, snapshot } = graph;
  const nWidth = snapshot.meta.node_fields.length;
  const eWidth = snapshot.meta.edge_fields.length;
  const nTypes = snapshot.meta.node_types[0];
  const eTypes = snapshot.meta.edge_types[0];
  const nodeName = index => strings[nodes[index*nWidth+1]];
  const retained = [];
  const buckets = new Map();
  const reverse = new Map();
  const describe = index => ({ name:nodeName(index), kind:nTypes[nodes[index*nWidth]], id:nodes[index*nWidth+2] });
  for (let index=0; index<nodes.length/nWidth; index++) {
    const offset = index*nWidth;
    const kind = nTypes[nodes[offset]];
    const key = kind === 'string' || kind === 'concatenated string' || kind === 'sliced string' || kind === 'code' ? kind : `${kind} ${nodeName(index)}`;
    const bucket = buckets.get(key) || {count:0, shallowBytes:0};
    bucket.count++;
    bucket.shallowBytes += nodes[offset+3];
    buckets.set(key,bucket);
    if (nodes[offset+5] === 2) {
      retained.push({ ...describe(index), index });
      reverse.set(index, []);
    }
  }
  let edge=0;
  for(let index=0; index<nodes.length/nWidth; index++) {
    const total=nodes[index*nWidth+4];
    for(let count=0; count<total; count++,edge+=eWidth) {
      const target=edges[edge+2]/nWidth;
      const links=reverse.get(target);
      const kind=eTypes[edges[edge]];
      if (!links || kind==='weak' || links.length>=8) continue;
      const relation=['element','hidden'].includes(kind) ? edges[edge+1] : strings[edges[edge+1]];
      links.push({ ...describe(index), edge:relation, edgeKind:kind });
    }
  }
  return { buckets, nodes:snapshot.node_count, detached:retained.map(({index,...node})=>({...node,incoming:reverse.get(index)})) };
}

for(const mode of ['data','map']) {
  const early=readGraph(JSON.parse(await readFile(`${directory}/${mode}-close-1.heapsnapshot`,'utf8')));
  const late=readGraph(JSON.parse(await readFile(`${directory}/${mode}-close-10.heapsnapshot`,'utf8')));
  const increases=[];
  for(const [kind,after] of late.buckets) {
    const before=early.buckets.get(kind) || {count:0,shallowBytes:0};
    const delta=after.shallowBytes-before.shallowBytes;
    if (delta>0) increases.push({ kind, delta, count:after.count-before.count });
  }
  outcomes[mode]={
    nodes:[early.nodes,late.nodes], beforeDetached:early.detached, afterDetached:late.detached,
    largestShallowIncreases:increases.sort((a,b)=>b.delta-a.delta).slice(0,8)
  };
}
await writeFile(`${directory}/snapshot-summary.json`,JSON.stringify(outcomes,null,2)+'\n');
