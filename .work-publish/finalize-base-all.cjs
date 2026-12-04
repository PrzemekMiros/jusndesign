const fs=require('fs'),path=require('path'),crypto=require('crypto'),c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs'),{stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const sourcePath='C:/Users/ZMIEN NAZWE 1/Downloads/Base__Produkty__CSV_Dystanse_4_2026-12-01_13_05.csv';
const source=parse(fs.readFileSync(sourcePath,'utf8'),{columns:true,delimiter:';',bom:true});
const rows=parse(fs.readFileSync(__dirname+'/base-all-drafts/draft.csv','utf8'),{columns:true,delimiter:';',bom:true});
const evidence=JSON.parse(fs.readFileSync(__dirname+'/base-extracted.json')),facts=JSON.parse(fs.readFileSync(__dirname+'/base-all-drafts/facts.json')),report=JSON.parse(fs.readFileSync(__dirname+'/base-all-drafts/report.json'));
const dir=path.resolve(__dirname,'../wyniki/Base_Dystanse_2026-12-01');fs.mkdirSync(dir,{recursive:true});
const fields=['opis','opis_dodatkowy_1','opis_dodatkowy_2','opis_dodatkowy_3','opis_dodatkowy_4'];
const h=t=>'<h2>✅ '+t+'</h2>',li=(k,v)=>'<li><strong>'+k+':</strong> '+v+'</li>',norm=t=>t.replace(/,/g,'.').replace(/\s/g,'');
function setSpec(r,label,value){const d=c.load(r.opis_dodatkowy_1,null,false);const el=d('li').filter((i,e)=>d(e).find('strong').text()===label+':');if(el.length)el.replaceWith(li(label,value));else d('ul').append(li(label,value));r.opis_dodatkowy_1=d.html();}
const qc=[];
for(let i=0;i<rows.length;i++){
 const r=rows[i],s=source[i],e=evidence[i],f=facts[i],rep=report[i];
 if(r.produkt_sku!==s.produkt_sku)throw Error('Mapping');
 const note=t=>{if(!rep.notes.includes(t))rep.notes.push(t);};
 if(f.threads.length>1)setSpec(r,'Gwint','do potwierdzenia: źródło podaje '+f.threads.join(' oraz ')+'.');
 const primary=c.load(s.opis).text().replace(/\s+/g,' ');
 const primaryPcd=[...new Set((primary.slice(0,400).match(/\b[4568]\s*[x×]\s*\d+(?:[.,]\d+)?/g)||[]).map(norm))];
 if(primaryPcd.some(v=>!f.pcd.includes(v))){setSpec(r,'Rozstaw śrub','do potwierdzenia: nazwa '+f.pcd.join('/')+' mm; opis '+primaryPcd.join('/')+' mm.');note('Rozbieżny rozstaw śrub: nazwa '+f.pcd.join('/')+', początek opisu '+primaryPcd.join('/'));}
 if(r.produkt_sku==='OREDK0-5'){
  setSpec(r,'Grubość','do potwierdzenia: nazwa 7 mm, opis 6,6 mm.');
  r.opis_dodatkowy_3=h('Zastosowanie i kluczowe cechy')+'<p>Dystanse aluminiowe do zmiany osadzenia kół względem piast. Nazwa wskazuje rozstawy 5x139,7 i 6x139,7 mm oraz otwór 107,5 mm.</p><ul>'+li('Dopasowanie','sprawdź parametry konkretnej piasty i felgi; źródło nie podaje modeli aut.')+li('Grubość','wymaga potwierdzenia przed zakupem: w nazwie 7 mm, w opisie 6,6 mm.')+'</ul>';
  note('Grubość: 7 mm w nazwie, 6,6 mm w opisie. Brak potwierdzenia stopu 6061 T6 poza ogólnym stałym tekstem.');
 }
 if(r.produkt_sku==='OREDK2-1A-SJ'){
  setSpec(r,'Centrowanie','przód bez pierścienia, tył z pierścieniem.');
  setSpec(r,'Zawartość zestawu','2 dystanse bez pierścienia + 2 z pierścieniem; 20 nakrętek stożkowych M12x1,25.');
  r.opis_dodatkowy_4=r.opis_dodatkowy_4.replace('Źródło nie określa liczby dystansów w komplecie. Należy ją potwierdzić przed zakupem.','Komplet obejmuje 2 dystanse bez pierścienia na przód, 2 z pierścieniem na tył i 20 nakrętek stożkowych M12x1,25.');
  rep.notes=rep.notes.filter(n=>!n.startsWith('Brak potwierdzonej liczby'));f.qty='4';
 }
 if(/bez pierścienia/i.test(primary)&&/z kołnierzem/i.test(primary.slice(0,400))&&!/SJ$/.test(r.produkt_sku)){
  setSpec(r,'Centrowanie','do potwierdzenia: źródło podaje wersję z kołnierzem i bez pierścienia.');
  r.opis_dodatkowy_3=r.opis_dodatkowy_3.replace(/<li><strong>Konstrukcja:<\/strong>.*?<\/li>/,'');
  note('Sprzeczne informacje o obecności kołnierza/pierścienia centrującego.');
 }
 if(/Technologia CNC/.test(primary)){
  const add=li('Wykonanie','obróbka CNC; tolerancja 0,05 mm według danych źródłowych.');
  r.opis_dodatkowy_1=r.opis_dodatkowy_1.replace('</ul>',add+'</ul>');
 }
 // Preserve source-specific construction and mounting restrictions without importing marketing promises.
 if(/dystanse przelotowe/i.test(primary)){
  r.opis_dodatkowy_3=r.opis_dodatkowy_3.replace('<ul>','<p>Konstrukcja przelotowa; dobierz długość i gniazda śrub do felgi.</p><ul>');
  note('Źródło opisuje dystanse przelotowe ze śrubami, ale we wstępie wspomina też o szpilkach; zachowano konkretną kompletację śrub.');
 }
 if(/należy zmierzyć długość fabrycznych szpilek/i.test(primary)&&!r.opis_dodatkowy_3.includes('długość'))r.opis_dodatkowy_3=r.opis_dodatkowy_3.replace('</ul>',li('Przed zakupem','zmierz długość fabrycznych szpilek w miejscu montażu.')+'</ul>');
 if(/JLC200/.test(r.opis_dodatkowy_2))note('Źródłowe oznaczenie JLC200 zachowano bez korekty; wymaga potwierdzenia.');
 if(r.produkt_sku==='OREDK0-1')note('Stały tekst opis pozostaje zgodny z poleceniem użytkownika, mimo sprzeczności materiału.');
 if(r.opis_dodatkowy_1.length>1000)throw Error('Spec too long '+r.produkt_sku+' '+r.opis_dodatkowy_1.length);
 const lengths=Object.fromEntries(fields.map(k=>[k,r[k].length]));
 const exception=['DKQ-01-30','DKQ-01-40','DKQ-01-50'].includes(r.produkt_sku);
 for(const k of fields){if(!r[k]||(r[k].length>1000&&!(exception&&k==='opis_dodatkowy_2')))throw Error('Length '+r.produkt_sku+' '+k+' '+r[k].length);}
 for(const k of Object.keys(s))if(!fields.includes(k)&&s[k]!==r[k])throw Error('Protected column '+k);
 const expected=['✅ Specyfikacja techniczna','✅ Pasuje do:','✅ Zastosowanie i kluczowe cechy','✅ Najczęściej zadawane pytania'];
 for(let n=1;n<5;n++){const d=c.load(r[fields[n]],null,false);if(d('h2').length!==1||d('h2').text()!==expected[n-1])throw Error('Heading');if(d('script,style,img,a').length)throw Error('Unexpected HTML');}
 if(/<strong>Rodzaj:/.test(r.opis_dodatkowy_1))throw Error('Rodzaj');
 const d=c.load(r.opis_dodatkowy_2),tableRows=d('tbody tr');if(tableRows.length!==f.cars.length)throw Error('Lost vehicle '+r.produkt_sku);
 tableRows.each((j,el)=>{const actual=d(el).find('td').map((_,td)=>d(td).text()).get();if(JSON.stringify(actual)!==JSON.stringify(f.cars[j]))throw Error('Vehicle changed '+r.produkt_sku);});
 // Validate all non-conflicting extracted primary measurements and kit quantities.
 const specText=c.load(r.opis_dodatkowy_1).text();
 for(const v of [f.cb,...f.threads])if(v&&!norm(specText).includes(norm(v)))throw Error('Missing parameter '+r.produkt_sku+' '+v);
 if(f.boltCount&&!specText.includes(f.boltCount+' śrub'))throw Error('Missing bolts');
 if(f.maxHub&&!specText.includes(f.maxHub+' mm'))throw Error('Hub height');
 qc.push({produkt_id:r.produkt_id,produkt_sku:r.produkt_sku,status:rep.notes.length?'REVIEW':'PASS_SOURCE',...Object.fromEntries(fields.map(k=>['znaki_'+k,lengths[k]])),wyjatek_limitu:exception?'Pełna tabela pojazdów — zgoda użytkownika':'',uwagi:rep.notes.join(' | ')});
}
const csv=stringify(rows,{header:true,delimiter:';',bom:true,record_delimiter:'\r\n'}),dest=dir+'/Base_Dystanse_opisy_130.csv';fs.writeFileSync(dest,csv);
const roundtrip=parse(fs.readFileSync(dest,'utf8'),{columns:true,delimiter:';',bom:true});if(JSON.stringify(roundtrip)!==JSON.stringify(rows))throw Error('CSV roundtrip');
if(new Set(rows.map(r=>r.produkt_id)).size!==130)throw Error('Duplicate ids');
fs.writeFileSync(dir+'/Raport_walidacji.csv',stringify(qc,{header:true,delimiter:';',bom:true,record_delimiter:'\r\n'}));
fs.copyFileSync(sourcePath,dir+'/Zrodlo_oryginalne.csv');
fs.copyFileSync('C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/opisy-produktow.md',dir+'/Prompt_uzyty.md');
fs.writeFileSync(dir+'/Podglad_opisow.html','<!doctype html><html lang="pl"><meta charset="utf-8"><title>Opisy dystansów — 130 produktów</title><style>body{font:16px Arial;max-width:1100px;margin:30px auto;line-height:1.5}details{border:1px solid #bbb;padding:15px;margin:12px 0}summary{cursor:pointer;font-weight:bold}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 10px}.field{border-top:1px solid #ddd;padding:10px 0}small{color:#555}</style><h1>Opisy dystansów — 130 produktów</h1>'+rows.map((r,i)=>'<details><summary>'+r.produkt_sku+' — '+r.produkt_nazwa+'</summary>'+fields.map(k=>'<div class="field"><small>'+k+' — '+r[k].length+' znaków HTML</small>'+r[k]+'</div>').join('')+'<p><strong>Status:</strong> '+qc[i].status+'</p><p>'+qc[i].uwagi+'</p></details>').join('')+'</html>');
const summary={products:rows.length,description_fields:rows.length*5,protected_columns_preserved:true,roundtrip:true,approved_limit_exceptions:qc.filter(r=>r.wyjatek_limitu).map(r=>({sku:r.produkt_sku,length:r.znaki_opis_dodatkowy_2})),review:qc.filter(r=>r.status==='REVIEW').length,source_pass:qc.filter(r=>r.status==='PASS_SOURCE').length,sha256:crypto.createHash('sha256').update(csv).digest('hex')};
fs.writeFileSync(dir+'/Podsumowanie.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({dir,...summary},null,2));
