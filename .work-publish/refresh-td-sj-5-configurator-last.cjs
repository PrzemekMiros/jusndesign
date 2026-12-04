const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const root='C:/xampp/htdocs/prestashop8',previous='TD-SJ-5-no-geo-20261201T104753';
const op='TD-SJ-5-configurator-last-'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15),stage=path.join(__dirname,op);fs.mkdirSync(stage);
const rows=parse(fs.readFileSync(path.join(root,'produkty/generated',previous,'TD-SJ-5-pl-en.csv')),{columns:true,bom:true,delimiter:';'});
if(rows.length!==1||rows[0].reference!=='TD-SJ-5')throw new Error('Wrong product');
const row=rows[0],checks=[];
for(const lang of ['pl','en']){
 const field='opis_pelny_'+lang,short='opis_krotki_'+lang,doc=c.load(row[field]);
 const first=doc('body>p').first();
 if(first.find('strong').length!==6||!first.text().startsWith('✅'))throw new Error('Expected six features');
 const block='<p>'+first.find('strong').toArray().map(el=>'✅ <strong>'+doc(el).text()+'</strong>').join(' |<br>\n')+'</p>';
 first.remove();doc('a').parent('p').remove();
 row[field]=doc('body').html();const currentShort=c.load(row[short]);const button=currentShort('a').parent('p');if(button.length!==1)throw new Error('Expected one button');const buttonHTML=currentShort.html(button);button.remove();row[short]=currentShort('body').html()+block+buttonHTML;
 const brief=c.load(row[short]),long=c.load(row[field]);
 if(brief('body>p').eq(-2).find('br').length!==5||brief('body>p').eq(-2).find('strong').length!==6||brief('a').length!==1||brief('body>p').last().find('a').length!==1||long('a').length!==0||long('body>p').first().text()!=='⭐⭐⭐⭐⭐'||long('h2').length!==3)throw new Error('Invalid structure');
 checks.push({language:lang,features_before_configurator:true,feature_lines:6,line_breaks:5,configurator_last:true,long_starts_with_stars:true,no_geo_section:true});
 fs.writeFileSync(path.join(stage,'TD-SJ-5-'+lang+'.html'),'<section>'+row[short]+'</section><hr><section>'+row[field]+'</section>');
}
fs.writeFileSync(path.join(stage,'TD-SJ-5-pl-en.csv'),stringify(rows,{header:true,bom:true,delimiter:';'}));
fs.copyFileSync(path.join(root,'produkty/archive',previous,'source.csv'),path.join(stage,'source.csv'));
fs.writeFileSync(path.join(stage,'checks.json'),JSON.stringify(checks,null,2));
let apply=fs.readFileSync(path.join(__dirname,'apply-td-sj-5.php'),'utf8').replace('trial-TD-SJ-5-20261201T103931-c74a',op).replace('b09db0a64c330c482636b07e5c499dab48cdc26faf3d2b0722ea2cbcf47916e6',crypto.createHash('sha256').update(fs.readFileSync(path.join(stage,'TD-SJ-5-pl-en.csv'))).digest('hex'));
apply=apply.replace("__DIR__.'/suspension-import-state.json'","'"+path.join(__dirname,'suspension-import-state.json').replace(/\\/g,'/')+"'");
fs.writeFileSync(path.join(stage,'apply.php'),apply);
fs.writeFileSync(path.join(__dirname,'refresh-td-sj-5-plan.json'),JSON.stringify({op,stage,dest:path.join(root,'produkty/generated',op),source:path.join(root,'produkty/source',op+'.csv'),checks},null,2));
console.log(JSON.stringify({op,checks},null,2));
