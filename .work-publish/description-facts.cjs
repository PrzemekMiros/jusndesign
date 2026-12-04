const fs=require('fs');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const source='C:/Users/ZMIEN NAZWE 1/Downloads/request_sql_5(5).csv';
const rows=parse(fs.readFileSync(source),{columns:true,bom:true,delimiter:';',skip_empty_lines:true});
const unique=[...new Map(rows.map(x=>[x.reference,x])).values()];
const txt=h=>c.load(h||'').text().replace(/\s+/g,' ').trim();
const code=/\b(?:BMX|BM|FC|TDC|TDCA|TDPR|TDSP|TDUK|TDUB|TDGP|TDGS|TDBH|TDSK|TDCP|TOY|NIS|MIT|FOR|HOL|ISU|DOD|FS|LSV|LSJ|OREPZH|SS|4WTB|TDR)[-\d]/i;
function kit(x,lang){
 const short=c.load(x['opis_krotki_'+lang]||'');
 let list=short('li').map((i,e)=>txt(short(e).html())).get();
 if(list.some(s=>code.test(s)))return list;
 const full=c.load(x['opis_pelny_'+lang]||'');
 let table=full('table').filter((i,e)=>/Numer katalogowy.*Ilość|Part Number.*Quantity|Part number.*Quantity/i.test(txt(full(e).html()))).first();
 if(table.length)return table.find('tr').slice(1).map((i,e)=>full(e).find('td').map((j,d)=>txt(full(d).html())).get().join(' — ')).get();
 let h=full('h2,h3,h4').filter((i,e)=>/Zawartość zestawu|Kit contents|Kit includes/i.test(txt(full(e).html()))).first();
 if(h.length){let section=h.nextUntil('h2,h3,h4');list=section.find('li').map((i,e)=>txt(full(e).html())).get();if(list.length)return list;}
 list=full('li').map((i,e)=>txt(full(e).html())).get().filter(s=>code.test(s)&&/\bx\s*\d|×\s*\d|\d\s*(szt|komplet|para|zestaw|set|pair)/i.test(s));
 return [...new Set(list)];
}
const facts=unique.map(x=>({reference:x.reference,namePL:x.nazwa_pl,nameEN:x.nazwa_en,kitPL:kit(x,'pl'),kitEN:kit(x,'en')}));
fs.writeFileSync('.work-publish/description-facts.json',JSON.stringify(facts,null,2));
if(require.main===module)for(const x of facts)console.log(x.reference+' PL:'+x.kitPL.length+' EN:'+x.kitEN.length+'\n'+x.kitPL.join(' | '));
module.exports={rows,unique,txt,kit,code};
