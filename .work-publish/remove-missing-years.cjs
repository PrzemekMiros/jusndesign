const fs=require('fs'),path=require('path');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs'),{stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const dir=path.resolve(__dirname,'../wyniki/Base_Dystanse_2026-12-01'),file=dir+'/Base_Dystanse_opisy_130_v2.csv';
const original=fs.readFileSync(file),rows=parse(original,{columns:true,delimiter:';',bom:true}),before=structuredClone(rows);let products=0,removed=0;
for(const r of rows){const old=r.opis_dodatkowy_2;r.opis_dodatkowy_2=old.replace(/\s*[—–-]\s*rocznik:\s*nie podano/gi,()=>{removed++;return '';});if(old!==r.opis_dodatkowy_2)products++;}
const csv=stringify(rows,{header:true,delimiter:';',bom:true,record_delimiter:'\r\n'}),actual=parse(csv,{columns:true,delimiter:';',bom:true});
for(let i=0;i<rows.length;i++)for(const k of Object.keys(before[i])){if(k!=='opis_dodatkowy_2'&&before[i][k]!==actual[i][k])throw Error('Unexpected change');if(k==='opis_dodatkowy_2'&&JSON.stringify(before[i][k].match(/\d+/g))!==JSON.stringify(actual[i][k].match(/\d+/g)))throw Error('Year or model changed');}
if(/rocznik:\s*nie podano/i.test(csv))throw Error('Remaining placeholder');
fs.writeFileSync(dir+'/Base_Dystanse_opisy_130_v2_przed_usunieciem_brakujacych_rocznikow_'+Date.now()+'.csv',original);fs.writeFileSync(file,csv);
fs.writeFileSync(dir+'/Raport_usuniecia_brakujacych_rocznikow.json',JSON.stringify({checked:130,products,removed,existing_years_and_model_numbers_preserved:true},null,2));
const promptPath='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/opisy-produktow.md';let prompt=fs.readFileSync(promptPath,'utf8');const old='Przy podanym modelu bez roczników użyj zapisu „Marka Model — rocznik: nie podano” i zachowaj zastrzeżenia zgodności.';
if(!prompt.includes(old))throw Error('Prompt rule missing');
prompt=prompt.replace(old,'Przy podanym modelu bez potwierdzonych roczników wpisz wyłącznie markę i model (np. „BMW Serii 1 E81/82/87/88”), bez separatora i bez dopisków „rocznik: nie podano”, „brak danych” ani podobnych placeholderów. Nie zgaduj roczników i nie utożsamiaj lat produkcji modelu z potwierdzonym zakresem kompatybilności. Zachowaj zastrzeżenia zgodności.');
fs.writeFileSync(__dirname+'/base-prompt-no-missing-years.md',prompt);console.log(JSON.stringify({checked:130,products,removed}));
