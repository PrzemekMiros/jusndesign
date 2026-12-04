const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const root='C:/xampp/htdocs/prestashop8',op='category17-descriptions-'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15),stage=path.join(__dirname,op);fs.mkdirSync(stage);
const read=p=>parse(fs.readFileSync(p),{columns:true,bom:true,delimiter:';'});
const inventory=JSON.parse(fs.readFileSync(path.join(__dirname,'category17-current.json')));
const previous=read(path.join(root,'produkty/generated/20261201-092528-1844fa/tough-dog-opisy-pl-en.csv'));
const example=read(path.join(root,'produkty/generated/TD-SJ-5-configurator-last-20261201T111149/TD-SJ-5-pl-en.csv'))[0];
const original=read(path.join(root,'produkty/archive/20261201-092528-1844fa/source.csv'));
const originals=[...new Map(original.map(r=>[r.reference,r])).values()];
if(inventory.products.length!==52||previous.length!==52||inventory.products.some(p=>!previous.some(r=>r.reference===p.reference)))throw new Error('Category membership mismatch');
const checks=[],generated=[];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
for(const prior of previous){
 const row={...prior};
 for(const lang of ['pl','en']){
  const full='opis_pelny_'+lang,short='opis_krotki_'+lang;
  if(row.reference==='TD-SJ-5'){row[full]=example[full];row[short]=example[short];}
  else{
   const doc=c.load(row[full]);const first=doc('body>p').first();
   const features=first.find('strong').toArray().map(el=>doc(el).text());
   if(features.length!==6)throw new Error('Unexpected feature count '+row.reference);
   const lead=doc('body>p').eq(2).html();first.remove();
   const geo=doc('h2').filter((i,e)=>/Najważniejsze cechy|Key product facts/.test(doc(e).text()));
   if(geo.length!==1)throw new Error('Missing old GEO section');
   geo.nextUntil('h2').remove();geo.remove();
   const faq=doc('h2').filter((i,e)=>/FAQ/.test(doc(e).text()));
   faq.text(lang==='pl'?'✅ Najczęściej zadawane pytania':'✅ Frequently asked questions');
   faq.nextUntil('h2').filter('h3').each((i,e)=>doc(e).text(doc(e).text().replace(/^✅\s*/,'')));
   row[full]=doc('body').html();
   const link='<p><a class="btn btn-default" href="https://www.toughdog.com.au/Kit-Builder.aspx" target="_blank" rel="'+(lang==='pl'?'noopener':'noopener noreferrer')+'">'+(lang==='pl'?'Konfigurator':'Configurator')+'</a></p>';
   row[short]='<p>'+lead+'</p><p>'+features.map(f=>'✅ <strong>'+esc(f)+'</strong>').join(' |<br>\n')+'</p>'+link;
  }
  const shortDoc=c.load(row[short]),longDoc=c.load(row[full]),parts=shortDoc('body').children(),faq=longDoc('h2').filter((i,e)=>/Najczęściej zadawane|Frequently asked/.test(longDoc(e).text()));
  const item={reference:row.reference,language:lang,feature_count:parts.eq(-2).find('strong').length,line_breaks:parts.eq(-2).find('br').length,configurator_last:parts.last().find('a').attr('href')==='https://www.toughdog.com.au/Kit-Builder.aspx',long_starts_with_stars:longDoc('body>p').first().text()==='⭐⭐⭐⭐⭐',no_geo:!longDoc('h2').toArray().some(e=>/Najważniejsze cechy|Key product facts/.test(longDoc(e).text())),faq_count:faq.nextUntil('h2').filter('h3').length,faq_without_emoji:faq.nextUntil('h2').filter('h3').toArray().every(e=>!longDoc(e).text().startsWith('✅'))};
  if(item.feature_count!==6||item.line_breaks!==5||item.faq_count!==8||Object.values(item).includes(false))throw new Error(JSON.stringify(item));
  // All specification and contents list items remain intact; only the opening and question blocks moved/removed.
  if(row.reference!=='TD-SJ-5'){
   const old=c.load(prior[full]),nowText=longDoc.text();
   const spec=old('h2').filter((i,e)=>/Pełna specyfikacja|Full technical specifications/.test(old(e).text()));
   const entries=spec.nextUntil('h2').find('li').toArray().map(e=>old(e).text());
   if(entries.some(t=>!nowText.includes(t)))throw new Error('Specification altered '+row.reference);
  }
  checks.push(item);
 }
 row.update_status='READY_TO_APPLY';row.shop_verified='NIE';generated.push(row);
 fs.writeFileSync(path.join(stage,'tough-dog-opisy-pl-en.csv'),stringify(generated,{header:true,bom:true,delimiter:';'}));
}
fs.writeFileSync(path.join(stage,'source.csv'),stringify(originals,{header:true,bom:true,delimiter:';'}));
fs.writeFileSync(path.join(stage,'structure-check.json'),JSON.stringify(checks,null,2));
fs.copyFileSync(path.join(root,'produkty/reports/20261201-092528-1844fa/source-issues.csv'),path.join(stage,'source-issues.csv'));
const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(stage,'tough-dog-opisy-pl-en.csv'))).digest('hex');
let apply=fs.readFileSync(path.join(__dirname,'apply-product-descriptions.php'),'utf8').replace('20261201-092528-1844fa/tough-dog-opisy-pl-en.csv',op+'/tough-dog-opisy-pl-en.csv').replace('54cbe79c05c58568a0577ad60833253a85b1e092b162fc0380f3e73505a81a7b',hash);
apply=apply.replace("$mapping=json_decode", "$categoryRows=$db->query(\"SELECT p.reference FROM {$prefix}category_product cp JOIN {$prefix}product p ON p.id_product=cp.id_product WHERE cp.id_category=17\")->fetchAll(PDO::FETCH_COLUMN);$expectedRefs=array_keys($rows);sort($categoryRows);sort($expectedRefs);if($categoryRows!==$expectedRefs)throw new Exception('Category changed');\n$mapping=json_decode");
apply=apply.replace("__DIR__.'/suspension-import-state.json'","'"+path.join(__dirname,'suspension-import-state.json').replace(/\\/g,'/')+"'").replace("__DIR__.'/description-apply-'","'"+__dirname.replace(/\\/g,'/')+"/description-apply-'");
fs.writeFileSync(path.join(stage,'apply.php'),apply);
fs.writeFileSync(path.join(__dirname,'category17-descriptions-plan.json'),JSON.stringify({op,stage,hash,products:52,translations:104},null,2));
console.log(JSON.stringify({op,products:52,translations:104,structure_checks_passed:checks.length},null,2));
