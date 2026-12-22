import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import worker from './worker.js'
export function database(file=':memory:'){
 const sql=new DatabaseSync(file)
 sql.exec(readFileSync('schema.sql','utf8'))
 return {prepare:q=>({bind:(...a)=>({first:()=>sql.prepare(q).get(...a),run:()=>sql.prepare(q).run(...a)})})}
}
export function serve(file){
 const DB=database(file)
 return createServer(async (r,s)=>{
 try{
 const url=new URL(r.url,'http://'+r.headers.host)
 if(url.pathname.startsWith('/api/')){
  let body=''
  for await(const piece of r)body+=piece
  const req=new Request(url,{method:r.method,headers:{...r.headers,'CF-Connecting-IP':r.socket.remoteAddress},body:body||undefined})
  const res=await worker.fetch(req,{DB})
  s.writeHead(res.status,Object.fromEntries(res.headers))
  s.end(await res.text())
 }else{
  const path=url.pathname==='/'?'/index.html':url.pathname
  const type={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg'}[path.split('.').pop()]
  if(!type||!/^\/[\w.-]+$/.test(path))throw Error()
  const data=readFileSync('public'+path)
  s.writeHead(200,{'Content-Type':type==='audio/mpeg'?type:type+'; charset=utf-8','Content-Length':data.length})
  s.end(data)
 }
 }catch{s.writeHead(404);s.end()}
 })
}
if(import.meta.main)serve('santa.sqlite').listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
