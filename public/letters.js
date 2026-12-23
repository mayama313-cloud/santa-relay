import {pick} from './rules.js'

const pair=(ja,en)=>({ja,en})
const choose=list=>list[pick(list.length)]
const plush=[pair('くまのぬいぐるみ','a teddy bear'),pair('うさぎのぬいぐるみ','a stuffed bunny'),pair('ねこのぬいぐるみ','a stuffed cat')]
const books=[pair('恐竜の絵本','a dinosaur picture book'),pair('星の絵本','a picture book about stars'),pair('海の絵本','a picture book about the sea')]
const art=[pair('色えんぴつセット','a set of colored pencils'),pair('水彩絵の具セット','a watercolor set'),pair('パステルセット','a set of pastels')]
const kits=[pair('飛行機の模型キット','a model airplane kit'),pair('帆船の模型キット','a model sailboat kit'),pair('ロケットの模型キット','a model rocket kit')]

const countries=[
 {
  country:pair('日本','Japan'),
  names:[pair('はると','Haruto'),pair('ひまり','Himari'),pair('そうた','Sota'),pair('ゆい','Yui'),pair('れん','Ren'),pair('あおい','Aoi')],
  treats:[pair('どら焼き','dorayaki'),pair('たい焼き','taiyaki'),pair('カステラ','castella cake')]
 },
 {
  country:pair('フランス','France'),
  names:[pair('ルイ','Louis'),pair('レア','Léa'),pair('ルイーズ','Louise'),pair('ガブリエル','Gabriel'),pair('ジュール','Jules'),pair('クロエ','Chloé')],
  treats:[pair('マドレーヌ','madeleines'),pair('フィナンシェ','financiers'),pair('カヌレ','canelés')]
 },
 {
  country:pair('イタリア','Italy'),
  names:[pair('ソフィア','Sofia'),pair('ジュリア','Giulia'),pair('レオナルド','Leonardo'),pair('エドアルド','Edoardo'),pair('アリーチェ','Alice'),pair('マッテオ','Matteo')],
  treats:[pair('パネットーネ','panettone'),pair('パンドーロ','pandoro'),pair('ティラミス','tiramisu')]
 },
 {
  country:pair('メキシコ','Mexico'),
  names:[pair('マテオ','Mateo'),pair('ソフィア','Sofía'),pair('バレンティナ','Valentina'),pair('サンティアゴ','Santiago'),pair('エミリアーノ','Emiliano'),pair('マリア','María')],
  treats:[pair('コンチャ','conchas'),pair('チュロス','churros'),pair('トレスレチェスケーキ','tres leches cake')]
 },
 {
  country:pair('ドイツ','Germany'),
  names:[pair('エミリア','Emilia'),pair('ミア','Mia'),pair('ベン','Ben'),pair('フィン','Finn'),pair('ハンナ','Hannah'),pair('パウル','Paul')],
  treats:[pair('シュトレン','stollen'),pair('レープクーヘン','Lebkuchen'),pair('バウムクーヘン','Baumkuchen')]
 }
]
export const guests={hikakin:pair('ヒカキン','HIKAKIN'),seikin:pair('セイキン','SEIKIN')}

export function makeLetter(preview,siblings=[]){
 const guest=!siblings.length&&(preview|| (Math.random()<.015?choose(Object.values(guests)):null))
 const {country,names,treats}=siblings.length?countries.find(c=>c.country===siblings[0].country):guest?countries[0]:choose(countries)
 const age=3+pick(10)
 const groups=age<=5?[plush,books]:age<=8?[books,art]:[art,kits]
 const options=[...choose(guest?groups:[...groups,treats])]
 const wish=choose(options.filter(option=>!siblings.some(s=>s.wish===option)))
 for(let i=options.length-1;i>0;i--){
  const j=pick(i+1)
  ;[options[i],options[j]]=[options[j],options[i]]
 }
 const name=guest||choose(names.filter(n=>!siblings.some(s=>s.name===n)))
 return {name,country,age,wish,options}
}
export function household(preview){
 const roll=Math.random(),count=roll<.6?1:roll<.9?2:3
 const children=[]
 while(children.length<count)children.push(makeLetter(preview,children))
 return children
}
