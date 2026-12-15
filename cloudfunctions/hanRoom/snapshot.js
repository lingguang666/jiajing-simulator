'use strict'
// Preserve object identity (targets, parent farms and circular combat references).
function pack(root){
 const nodes=[],index=new Map()
 function ref(v){
  if(v===null||typeof v!=='object')return v
  if(index.has(v))return [index.get(v)]
  const n=nodes.length,out=Array.isArray(v)?[]:{}
  index.set(v,n);nodes.push(out)
  for(const k of Object.keys(v))out[k]=ref(v[k])
  return [n]
 }
 ref(root);return JSON.stringify(nodes)
}
function unpack(data){
 const nodes=JSON.parse(data)
 for(const o of nodes)for(const k of Object.keys(o))if(Array.isArray(o[k]))o[k]=nodes[o[k][0]]
 return nodes[0]
}
module.exports={pack,unpack}