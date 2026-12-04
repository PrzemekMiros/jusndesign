const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const op='20261201-092528-1844fa',shop='C:/xampp/htdocs/prestashop8';
const staging=path.join(__dirname,'descriptions-'+op);
const dest=path.join(shop,'produkty/generated',op),reports=path.join(shop,'produkty/reports',op),archive=path.join(shop,'produkty/archive',op);
for(const dir of [dest,reports,archive])fs.mkdirSync(dir,{recursive:true});
// Preserve any existing global validator output before invoking the required pipeline.
const globalReports=path.join(shop,'produkty/reports'),backup=path.join(reports,'previous-global-reports');
if(!fs.existsSync(backup)){fs.mkdirSync(backup);for(const n of fs.readdirSync(globalReports))if(fs.statSync(path.join(globalReports,n)).isFile())fs.copyFileSync(path.join(globalReports,n),path.join(backup,n));}
for(const n of fs.readdirSync(staging)){
 const target=/source-issues|structure-check/.test(n)?reports:dest;
 fs.copyFileSync(path.join(staging,n),path.join(target,n));
}
let test=spawnSync(process.execPath,['produkty/scripts/test.mjs'],{cwd:shop,encoding:'utf8'});
fs.writeFileSync(path.join(reports,'pipeline-test.log'),test.stdout+'\n'+test.stderr);
if(test.status!==0)throw new Error('Pipeline tests failed: '+test.status);
const result={test_exit:test.status,language_results:{}};
for(const lang of ['pl','en']){
 const dir=path.join(reports,lang);fs.mkdirSync(dir,{recursive:true});
 const r=spawnSync(process.execPath,['produkty/scripts/process.mjs','validate','--source',path.join(dest,'validation-source-'+lang+'.csv'),'--generated',path.join(dest,'validation-generated-'+lang+'.csv')],{cwd:shop,encoding:'utf8'});
 fs.writeFileSync(path.join(dir,'validator.log'),r.stdout+'\n'+r.stderr);
 if(r.status===2||r.error)throw new Error('Validator runtime error '+lang+' '+r.stderr);
 for(const n of ['validation-errors.csv','validation-summary.csv','validation-summary.json','semantic-review-candidates.csv'])fs.copyFileSync(path.join(globalReports,n),path.join(dir,n));
 result.language_results[lang]={exit:r.status,...JSON.parse(fs.readFileSync(path.join(dir,'validation-summary.json'),'utf8'))};
}
fs.writeFileSync(path.join(reports,'pipeline-result.json'),JSON.stringify(result,null,2));
// Original source.csv and prepare metadata stay untouched; archive final artifacts separately.
fs.cpSync(dest,path.join(archive,'final-generated'),{recursive:true});
fs.cpSync(reports,path.join(archive,'final-reports'),{recursive:true});
fs.writeFileSync(path.join(archive,'completion.json'),JSON.stringify({operation:op,database_updated:false,original_source_sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(archive,'source.csv'))).digest('hex'),generated:dest,reports,validation:result},null,2));
console.log(JSON.stringify(result,null,2));
