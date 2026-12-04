const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'category17-descriptions-plan.json')));
const op='category17-hr-'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15),stage=path.join(__dirname,op);
fs.mkdirSync(stage);
const rows=parse(fs.readFileSync(path.join(old.stage,'tough-dog-opisy-pl-en.csv'),'utf8'),{columns:true,delimiter:';',bom:true});
const checks=[];
for(const row of rows)for(const lang of ['pl','en']){
 const field='opis_pelny_'+lang,original=row[field],d=c.load(original,null,false),text=d.root().text();
 d('h2').each((i,el)=>{while(d(el).prev().is('hr'))d(el).prev().remove();if(i)d(el).before('<hr>');});
 row[field]=d.html();
 if(d.root().text()!==text)throw Error('Text changed');
 const heads=d('h2');
 if(heads.length<3||d('hr').length!==heads.length-1)throw Error('Invalid separators');
 heads.each((i,el)=>{if(d(el).prev().is('hr')!==(i>0))throw Error('Invalid position');});
 checks.push({reference:row.reference,language:lang,h2:heads.length,hr:d('hr').length,text_preserved:true,pass:true});
}
if(rows.length!==52||new Set(rows.map(r=>r.reference)).size!==52)throw Error('Invalid products');
const csv=stringify(rows,{header:true,delimiter:';',bom:true}),hash=crypto.createHash('sha256').update(csv).digest('hex');
fs.writeFileSync(path.join(stage,'tough-dog-opisy-pl-en.csv'),csv);
for(const f of ['source.csv','source-issues.csv'])fs.copyFileSync(path.join(old.stage,f),path.join(stage,f));
fs.writeFileSync(path.join(stage,'structure-check.json'),JSON.stringify({products:52,translations:104,checks},null,2));
fs.writeFileSync(path.join(stage,'apply.php'),fs.readFileSync(path.join(old.stage,'apply.php'),'utf8').replaceAll(old.op,op).replaceAll(old.hash,hash));
fs.writeFileSync(path.join(__dirname,'category17-descriptions-plan.json'),JSON.stringify({op,stage,hash,products:52,translations:104},null,2));
console.log(JSON.stringify({op,products:52,translations:104,checks:'PASS'}));
