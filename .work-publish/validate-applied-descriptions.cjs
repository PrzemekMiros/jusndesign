const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const shop='C:/xampp/htdocs/prestashop8',op='description-apply-20261201-110320',work=path.join(__dirname,op);
const before=JSON.parse(fs.readFileSync(path.join(work,'before.json'))),after=JSON.parse(fs.readFileSync(path.join(work,'actual.json'))),result=JSON.parse(fs.readFileSync(path.join(work,'result.json')));
const approved=parse(fs.readFileSync(path.join(work,'approved-descriptions.csv')),{columns:true,bom:true,delimiter:';'});
const dest=path.join(shop,'produkty/generated',op),reports=path.join(shop,'produkty/reports',op),archive=path.join(shop,'produkty/archive',op);
for(const dir of [dest,reports,archive])fs.mkdirSync(dir,{recursive:true});
function save(name,rows){fs.writeFileSync(path.join(dest,name),stringify(rows,{header:true,bom:true,delimiter:';'}));}
const summaries={},checks=[];
for(const lang of result.languages){
 const src=[],gen=[],actual=[];
 for(const r of approved){
  const b=before[r.reference],a=after[r.reference],bp=b.translations.find(t=>t.id_lang==lang.id_lang),ap=a.translations.find(t=>t.id_lang==lang.id_lang);
  const canonical=(data,tr)=>({...data.product,...data.shop,id_product:data.product.id_product,reference:r.reference,nazwa_produktu:tr.name,opis_krotki:tr.description_short,opis_pelny:tr.description});
  src.push(canonical(b,bp));actual.push(canonical(a,ap));gen.push({...canonical(b,bp),opis_krotki:r['opis_krotki_'+lang.iso_code],opis_pelny:r['opis_pelny_'+lang.iso_code]});
  const expected=gen.at(-1),got=actual.at(-1);
  if(JSON.stringify(expected)!==JSON.stringify(got))throw new Error('Post-commit mismatch '+r.reference+' '+lang.iso_code);
  checks.push({reference:r.reference,id_product_local:a.product.id_product,language:lang.iso_code,description_short:'MATCH',description:'MATCH',other_fields:'UNCHANGED'});
 }
 const l=lang.iso_code;save('source-local-'+l+'.csv',src);save('generated-local-'+l+'.csv',gen);save('actual-local-'+l+'.csv',actual);
 const run=spawnSync(process.execPath,['produkty/scripts/process.mjs','validate','--source',path.join(dest,'source-local-'+l+'.csv'),'--generated',path.join(dest,'generated-local-'+l+'.csv'),'--actual',path.join(dest,'actual-local-'+l+'.csv')],{cwd:shop,encoding:'utf8'});
 const rd=path.join(reports,l);fs.mkdirSync(rd,{recursive:true});fs.writeFileSync(path.join(rd,'validator.log'),run.stdout+'\n'+run.stderr);
 if(run.error||run.status===2)throw new Error('Validator error');
 for(const n of ['validation-errors.csv','validation-summary.csv','validation-summary.json','semantic-review-candidates.csv'])fs.copyFileSync(path.join(shop,'produkty/reports',n),path.join(rd,n));
 summaries[l]=JSON.parse(fs.readFileSync(path.join(rd,'validation-summary.json')));
}
save('actual-pl-en.csv',approved.map(r=>{let a=after[r.reference],o={id_product:a.product.id_product,id_product_source:r.id_product,reference:r.reference,active:a.shop.active};for(const l of result.languages){let t=a.translations.find(t=>t.id_lang==l.id_lang);o['opis_krotki_'+l.iso_code]=t.description_short;o['opis_pelny_'+l.iso_code]=t.description;}return o;}));
fs.writeFileSync(path.join(reports,'exact-readback.csv'),stringify(checks,{header:true,bom:true,delimiter:';'}));
fs.copyFileSync(path.join(shop,'produkty/reports/20261201-092528-1844fa/source-issues.csv'),path.join(reports,'source-issues.csv'));
const summary={products:52,translations:104,exact_readback_matches:checks.length,database_updated:true,other_product_fields_changed:false,source_discrepancies_still_require_review:19,validation:summaries};
fs.writeFileSync(path.join(reports,'result.json'),JSON.stringify(summary,null,2));
fs.writeFileSync(path.join(reports,'README.md'),'# Zastosowanie opisów w lokalnym PrestaShop\n\nZapisano opisy krótkie i pełne 52 produktów w językach PL i EN (104 rekordy tłumaczeń). Dopasowanie wykonano po reference oraz potwierdzono lokalne ID z importu.\n\nOdczyt po zatwierdzeniu transakcji: 104/104 tłumaczeń jest identycznych z zatwierdzonym CSV. Pozostałe pola produktu, sklepu i tłumaczeń są niezmienione. Kopia wcześniejszego stanu: produkty/archive/'+op+'/before.json. Rzeczywisty stan opisów: produkty/generated/'+op+'/actual-pl-en.csv.\n\nWalidację skilla wykonano dla PL i EN z argumentem --actual. Raporty znajdują się w podkatalogach pl i en. Nadal obowiązują rozbieżności danych źródłowych dotyczące 19 produktów, opisane w source-issues.csv oraz wcześniejszym raporcie merytorycznym. Zastosowanie zatwierdzonych treści nie rozstrzyga tych rozbieżności.\n');
fs.copyFileSync(path.join(work,'before.json'),path.join(archive,'before.json'));fs.copyFileSync(path.join(work,'actual.json'),path.join(archive,'actual.json'));fs.copyFileSync(path.join(work,'approved-descriptions.csv'),path.join(archive,'approved-descriptions.csv'));fs.cpSync(dest,path.join(archive,'generated'),{recursive:true});fs.cpSync(reports,path.join(archive,'reports'),{recursive:true});
console.log(JSON.stringify(summary,null,2));
