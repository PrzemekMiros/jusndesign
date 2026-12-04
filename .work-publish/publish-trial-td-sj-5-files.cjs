const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const {op,dir}=JSON.parse(fs.readFileSync(path.join(__dirname,'trial-td-sj-5-latest.json')));
const root='C:/xampp/htdocs/prestashop8',products=path.join(root,'produkty'),source=path.join(products,'source',op+'.csv'),dest=path.join(products,'generated',op),reports=path.join(products,'reports',op),archive=path.join(products,'archive',op);
const resume=process.argv.includes('--resume-report');
if(!resume&&(fs.existsSync(archive)||fs.existsSync(dest)))throw new Error('Operation already exists');
if(!resume){
fs.copyFileSync(path.join(dir,'source-single.csv'),source);
const prep=spawnSync(process.execPath,['produkty/scripts/process.mjs','prepare','--source',source,'--operation',op],{cwd:root,encoding:'utf8'});
if(prep.status!==0)throw new Error(prep.stderr);
fs.mkdirSync(dest);fs.mkdirSync(reports);
fs.writeFileSync(path.join(reports,'prepare.log'),prep.stdout);
for(const name of fs.readdirSync(dir)){fs.copyFileSync(path.join(dir,name),path.join(name==='checks.json'?reports:dest,name));}
}
const summary={};
for(const l of ['pl','en']){
 if(resume){summary[l]=JSON.parse(fs.readFileSync(path.join(reports,l,'validation-summary.json')));continue;}
 const rd=path.join(reports,l);fs.mkdirSync(rd);
 const run=spawnSync(process.execPath,['produkty/scripts/process.mjs','validate','--source',path.join(dest,'source-'+l+'.csv'),'--generated',path.join(dest,'generated-'+l+'.csv')],{cwd:root,encoding:'utf8'});
 fs.writeFileSync(path.join(rd,'validator.log'),run.stdout+'\n'+run.stderr);
 if(run.error||run.status===2)throw new Error('Validator error');
 for(const name of ['validation-errors.csv','validation-summary.csv','validation-summary.json','semantic-review-candidates.csv'])fs.copyFileSync(path.join(products,'reports',name),path.join(rd,name));
 summary[l]=JSON.parse(fs.readFileSync(path.join(rd,'validation-summary.json')));
}
const issues=[
 ['Kod tylnego amortyzatora','Amortyzator tył FC310014 x 2','Amortyzator tylny FC310014 × 2; oznaczenie do potwierdzenia','Zapis źródłowy zachowany, nie poprawiano kodu na podstawie innych zestawów.','MEDIUM'],
 ['Ilość dystansu wału','Dystans wału LSV5-1','LSV5-1 — ilość wymaga potwierdzenia','Brak ilości w źródle.','HIGH'],
 ['Ilość dystansu odboju','Dystans odboju tylnego TDSP-037','TDSP-037 — ilość wymaga potwierdzenia','Brak ilości w źródle.','HIGH'],
 ['Jednostki kompletacji','Sprężyny przód TDC1109 x 1; Sprężyny tył TDC1005 x 1; Wzmacniane wahacze przód TDCA-017 x 1','Te same kody i mnożniki; brak utożsamiania pozycji × 1 z pojedynczą częścią','Źródło nie definiuje liczby pojedynczych elementów wszystkich kompletów.','MEDIUM']
].map(([parametr,oryginal,wygenerowany,uwaga,poziom])=>({id_product_source:'3145',id_product_local:'312',reference:'TD-SJ-5',nazwa:'Zestaw zawieszenia +60mm Jimny JB74 5 drzwi + wahacze przód',parametr,oryginal,wygenerowany,uwaga,poziom,status:'REVIEW'}));
fs.writeFileSync(path.join(reports,'semantic-review.csv'),stringify(issues,{header:true,bom:true,delimiter:';'}));
const fullSource='C:/xampp/htdocs/prestashop8/produkty/archive/20261201-092528-1844fa/source.csv';
if(crypto.createHash('sha256').update(fs.readFileSync(fullSource)).digest('hex')!=='a9131184c4ce17813e8d355b033f23f82d6583bb97f4469d07ff6283977648df')throw new Error('Archived original mismatch');
const provenance={operation:op,reference:'TD-SJ-5',source_original:fullSource,source_original_sha256:crypto.createHash('sha256').update(fs.readFileSync(fullSource)).digest('hex'),source_extract_sha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),database_updated:false,languages:['pl','en'],status:'REVIEW',validation:summary};
fs.writeFileSync(path.join(reports,'result.json'),JSON.stringify(provenance,null,2));
fs.writeFileSync(path.join(reports,'README.md'),`# Próba opisu TD-SJ-5\n\nPrzygotowano nową, indywidualnie opracowaną wersję PL i EN według aktualnego skilla opisy-produktow. Nie zapisano jej do bazy sklepu. Wersja już opublikowana w poprzedniej operacji pozostaje niezmieniona.\n\n## Pliki\n\n- CSV: produkty/generated/${op}/TD-SJ-5-pl-en.csv\n- Podgląd: produkty/generated/${op}/preview.html\n- HTML osobno: TD-SJ-5-pl.html oraz TD-SJ-5-en.html w tym samym katalogu.\n- Walidacja automatyczna: pl/ i en/.\n- Przegląd merytoryczny: semantic-review.csv.\n\nŹródło stanowi wyciąg jednego produktu z oryginalnego request_sql_5(5).csv, dopasowany po reference. Pole id_product w CSV to 3145 ze źródła; lokalne ID to 312. Dane innych produktów nie zostały połączone. Przygotowano nowy identyfikator operacji, kopię archiwalną i sumy SHA-256.\n\n## Aktualne zasady skilla\n\nZachowano przycisk Konfigurator/Configurator ze wskazanym adresem i atrybutami rel. Zastosowano szczegółowe polecenie skilla dotyczące zachowania tego konkretnego przycisku jako wyjątek od ogólnej zasady nieodsyłania na zewnętrzne strony. Nie dodano innych linków.\n\nPytania w sekcji Najczęściej zadawane pytania są bez emoji, zgodnie ze szczegółowym poleceniem w sekcji 6; nagłówki główne i pozostałe podsekcje zaczynają się od ✅. Jest 8 pytań FAQ, co spełnia zarówno zakres 3–12 w sekcji 6, jak i minimum 8 w końcowej liście wymagań.\n\n## Kontrola\n\nOba języki: 6 cech na początku, jeden blok gwiazdek, otwarcie 57 słów, 6 pozycji skróconej specyfikacji, 4 podsekcje szczegółowe, 5 korzyści po 2 punkty, pełna specyfikacja i kompletacja, 7 pytań faktograficznych, 8 FAQ. Zachowano wszystkie 13 kodów części.\n\nPrzegląd dwukierunkowy potwierdza zgodność modelu JB74 5-drzwiowego, liftu +60 mm, przedniej wyciągarki, zakresu wyposażenia 0–300 kg, tłoczyska 18 mm oraz wszystkich wymienionych cech konstrukcji amortyzatorów. Nie dodano roczników, regulacji 9-stopniowej ani średnicy 41 mm: wzmianka 41 mm w źródle opisuje historyczny test innego amortyzatora marki, nie specyfikację tego zestawu.\n\nW opisach pozostawiono niepewności co do ilości LSV5-1 i TDSP-037 oraz jednostek pozycji × 1. Kod FC310014 zachowano dosłownie i wskazano do potwierdzenia. Nie zastąpiono go kodem z innego zestawu. Szczegóły zawiera semantic-review.csv.\n\nPominięto historię marki, liczby krajów dystrybucji, superlatywy, zachętę do kontaktu i gwarancję z dawnego opisu. Gwarancji nie przeniesiono ze względu na polecenie skilla, aby nie obiecywać warunków gwarancji; oryginalna treść pozostaje w archiwalnym źródle. Automatyczny walidator może oznaczać te usunięcia jako różnice liczbowe.\n\nWynik: 1 produkt REVIEW, 0 zatwierdzonych do publikacji, 0 odrzuconych z powodu wykrytej zmiany danych. Walidator obu języków: 1 REVIEW i 0 FAIL. Brak --actual jest zamierzony: próba nie została zapisana do sklepu. Kod zakończenia 1 oznacza REVIEW, nie błąd działania.\n`);
fs.cpSync(dest,path.join(archive,'generated'),{recursive:true});fs.cpSync(reports,path.join(archive,'reports'),{recursive:true});
fs.copyFileSync('C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/prompt.md',path.join(archive,'prompt-used.md'));
fs.writeFileSync(path.join(archive,'completion.json'),JSON.stringify(provenance,null,2));
console.log(JSON.stringify({op,dest,reports,validation:summary,database_updated:false},null,2));
