const fs=require('fs'),path=require('path'),c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs'),{stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const dir=path.resolve(__dirname,'../wyniki/Base_Dystanse_2026-12-01');
const file=path.join(dir,'Base_Dystanse_opisy_130_v2.csv');const original=fs.readFileSync(file);
const rows=parse(original,{columns:true,delimiter:';',bom:true});const before=structuredClone(rows);const report=[];
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
for(const row of rows){
 const field='opis_dodatkowy_2',d=c.load(row[field],null,false);const tables=d('table');if(tables.length!==1)throw Error('Expected table '+row.produkt_sku);
 const vehicles=[];tables.find('tbody tr').each((i,el)=>{const cells=d(el).find('td').map((j,td)=>d(td).text().trim()).get();if(cells.length!==3)throw Error('Invalid row');vehicles.push(cells);});
 const items=vehicles.map(([brand,model,year])=>brand+' '+model+' — '+(/^nie podano$/i.test(year)?'rocznik: nie podano':year));
 tables.replaceWith(items.length?'<ul>'+items.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ul>':'');
 row[field]=d.html();const check=c.load(row[field],null,false);const actual=check('ul li').map((i,el)=>check(el).text()).get();
 if(JSON.stringify(actual)!==JSON.stringify(items)||check('table').length)throw Error('Content mismatch');
 const exception=['DKQ-01-30','DKQ-01-40','DKQ-01-50'].includes(row.produkt_sku);
 if(row[field].length>1000&&!exception)throw Error('Length '+row.produkt_sku+' '+row[field].length);
 report.push({produkt_sku:row.produkt_sku,liczba_zastosowan:items.length,znaki:row[field].length,wyjatek_limitu:row[field].length>1000?'zatwierdzona pełna lista quadów':'',status:'OK'});
}
const csv=stringify(rows,{header:true,delimiter:';',bom:true,record_delimiter:'\r\n'});const reread=parse(csv,{columns:true,delimiter:';',bom:true});
for(let i=0;i<before.length;i++)for(const key of Object.keys(before[i]))if(key!=='opis_dodatkowy_2'&&reread[i][key]!==before[i][key])throw Error('Unexpected change');
const stamp=new Date().toISOString().replace(/[:.]/g,'-');fs.writeFileSync(path.join(dir,'Base_Dystanse_opisy_130_v2_przed_listami_'+stamp+'.csv'),original);fs.writeFileSync(file,csv);
fs.writeFileSync(path.join(dir,'Raport_zamiany_tabel_na_listy.csv'),stringify(report,{header:true,delimiter:';',bom:true}));
console.log(JSON.stringify({file,products:rows.length,vehicles:report.reduce((a,r)=>a+r.liczba_zastosowan,0),exceptions:report.filter(r=>r.wyjatek_limitu),only_changed_field:'opis_dodatkowy_2'}));
