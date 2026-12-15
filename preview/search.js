// A question can narrow the catalog, but it can never supply a destination or a spec value.
const aliases = [
  ["钠离子","sodium ion"],["钠电","sodium ion"],["磷酸铁锂","lfp"],["锂离子","lithium ion"],
  ["活性炭","activated carbon"],["硬碳","hard carbon"],["硅碳","silicon carbon"],
  ["电解液","electrolyte"],["电池","cell"],["水分","water"],["含水量","water"],["电导率","conductivity"],
  ["密度","density"],["比表面积","surface area"],["容量","capacity"],["铝箔","aluminum foil"],
  ["铜箔","copper foil"],["集流体","current collector"],["粘结剂","binder"],["黏结剂","binder"],
];
function normalize(s) {
  let value = s.normalize("NFKC").toLowerCase().replace(/na[- ]ion/g,"sodium ion").replace(/li[- ]ion/g,"lithium ion");
  for (const [a,b] of aliases) value = value.replaceAll(a," "+b+" ");
  return value.replace(/[^a-z0-9.]+/g," ").replace(/\.(?!\d)/g,"").trim();
}
const compact = v => normalize(v).replaceAll(" ","");
const stop = new Set("for with what how please have show tell compare material product which looking about does price quote can the and that this are you from your need would like want grade".split(" "));
const terms = s => [...new Set(normalize(s).split(" ").map(v=>v.replace(/s$/,"")).filter(v=>v.length>1 && !stop.has(v)))];
export function findProducts(rows,question) {
  const q = compact(question);
  const refs = [...question.matchAll(/\bjf[ -]*[a-z]{2,4}[ -]*\d{3,}/gi)].map(m=>compact(m[0]));
  const words = terms(question);
  const exact = rows.filter(row=>refs.includes(compact(row.ref)) || (row.model && q.includes(compact(row.model))));
  if (exact.length || refs.length) return exact.slice(0,4);
  if (!words.length) return [];
  const phrase = normalize(question);
  const family = ["hard carbon","activated carbon","silicon carbon","copper foil","aluminum foil"].find(f=>phrase.includes(f));
  const scored = [];
  for (const row of rows) {
    if (family && !normalize(row.name+" "+row.product).includes(family)) continue;
    const title = terms(row.name+" "+row.product+" "+row.model);
    const attrs = terms(row.specs.flat().join(" "));
    const hits = words.filter(word=>title.includes(word));
    const specs = words.filter(word=>attrs.includes(word));
    if (!hits.length && !specs.some(word=>word.length>3 && /[a-z]/.test(word))) continue;
    const score = hits.length*5 + specs.length + (row.specs.length ? 0.3 : 0);
    scored.push({row,score});
  }
  scored.sort((a,b)=>b.score-a.score);
  return scored.filter(item=>item.score>=scored[0].score*0.72).slice(0,4).map(item=>item.row);
}
export function facts(row, question) {
  const words=terms(question);
  const relevant=row.specs.filter(([k])=>terms(k).some(t=>words.includes(t)));
  return (relevant.length? relevant:row.specs).slice(0,3).map(([k,v])=>k+" · "+v);
}
