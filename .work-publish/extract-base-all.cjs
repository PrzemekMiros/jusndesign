const fs=require('fs'),c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const rows=JSON.parse(fs.readFileSync(__dirname+'/base-all-source.json'));
const clean=s=>s.replace(/\s+/g,' ').trim();
const out=rows.map(r=>{
 const d=c.load(['opis','opis_dodatkowy_1','opis_dodatkowy_2','opis_dodatkowy_3','opis_dodatkowy_4'].map(k=>r[k]).join('\n'));
 const text=clean(d.text()),name=r.produkt_nazwa;
 const lists=d('li').toArray().filter(e=>!d(e).find('li').length).map(e=>clean(d(e).text()));
 const tables=d('table tr').toArray().map(e=>d(e).find('td').toArray().map(x=>clean(d(x).text()))).filter(x=>x.length>=2);
 const specs=lists.filter(t=>/^(Grubość|Rozstaw|Średnica|Otwór|Gwint|Rozmiar|Skok|Długość|Maksymalna|Rodzaj śrub|Materiał|Kołnierz|Liczba|Wykończenie|Kolor|Zawartość|Obróbka|Typ konstrukcji|Model \/ seria)/i.test(t)&&t.length<200);
 const nums=re=>[...new Set([...text.matchAll(re)].map(m=>m[1].replace(',','.')))];
 return {sku:r.produkt_sku,name,specs,tables,pcd:[...new Set((name+' '+text).match(/\b[4568]\s*[x×]\s*\d+(?:[.,]\d+)?/g))],threads:nums(/\b(M\d+[x×]\d+(?:[.,]\d+)?)/gi),qty:nums(/(?:komplet(?:u)?|zestaw(?:u)?|zawiera)\s*(\d+)\s*szt/gi),nameQty:(name.match(/(\d+)\s*szt/i)||[])[1],constraints:lists.filter(t=>/11 mm|50.?100|ręczn|kołnierza.*pia|długość.*śrub/i.test(t)&&t.length<500),text};
});
fs.writeFileSync(__dirname+'/base-extracted.json',JSON.stringify(out,null,2));
console.log(out.map(r=>({sku:r.sku,specs:r.specs,tables:r.tables.length,threads:r.threads,qty:r.qty,nameQty:r.nameQty})).map(x=>JSON.stringify(x)).join('\n'));
