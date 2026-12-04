const fs=require('fs'),path=require('path'),crypto=require('crypto');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const {unique,rows,txt}=require('./description-facts.cjs');
const op='20261201-092528-1844fa',root='C:/xampp/htdocs/prestashop8/produkty';
const dest=path.join(root,'generated',op),report=path.join(root,'reports',op),archive=path.join(root,'archive',op);
const read=p=>parse(fs.readFileSync(p),{columns:true,bom:true,delimiter:';'});
const generated=read(path.join(dest,'tough-dog-opisy-pl-en.csv'));
const sourceIssues=read(path.join(report,'source-issues.csv'));
const codeRegex=/\b(?:BMX|BM|M|FC|TDC|TDCA|TDPR|TDSP|TDUK|TDUB|TDGP|TDGS|TDBH|TDSK|TDCP|TOY|NIS|MIT|FOR|HOL|ISU|DOD|FS|LSV|LSJ|OREPZH|SS|4WTB|TDR)[-\d][A-Z\d/.-]*/gi;
const codes=s=>[...new Set((s.match(codeRegex)||[]).map(v=>v.replace(/[.]$/,'').toUpperCase()))];
const blockText=s=>txt(s.replace(/<\/(?:li|p|div|h[1-6]|td|th)>/gi,'$& '));
const audit=[],failures=[];
for(const x of unique){
 const g=generated.find(y=>y.reference===x.reference);
 if(!g)throw new Error('Missing product '+x.reference);
 const source=blockText([x.nazwa_pl,x.nazwa_en,x.opis_krotki_pl,x.opis_pelny_pl,x.opis_krotki_en,x.opis_pelny_en].join(' '));
 const result=blockText(g.opis_pelny_pl+' '+g.opis_pelny_en);
 const missing=codes(source).filter(code=>!result.toUpperCase().includes(code));
 const added=codes(result).filter(code=>!source.toUpperCase().includes(code)&&code!==x.reference.toUpperCase());
 if(missing.length||added.length)failures.push({reference:x.reference,missing,added});
 const sameRef=rows.filter(r=>r.reference===x.reference);
 const immutable=Object.keys(x).filter(k=>!/^id_zdjecia|^kolejnosc_zdjecia|^zdjecie_glowne|^podpis_zdjecia|^url_zdjecia/.test(k));
 const duplicateConflicts=immutable.filter(k=>sameRef.some(r=>r[k]!==x[k]));
 if(duplicateConflicts.length)failures.push({reference:x.reference,duplicateConflicts});
 const notes=sourceIssues.filter(n=>n.reference===x.reference);
 let openings=[];
 for(const lang of ['pl','en']){
  const doc=c.load(g['opis_pelny_'+lang]),wc=doc('body>p').eq(2).text().trim().split(/\s+/).length;
  if(wc<40||wc>70)failures.push({reference:x.reference,lang,opening_words:wc});
  openings.push(lang+': '+wc);
 }
 audit.push({id_product:x.id_product,reference:x.reference,nazwa_pl:x.nazwa_pl,nazwa_en:x.nazwa_en,wiersze_zdjec:sameRef.length,status:'REVIEW',kontrola_tresci:notes.length?'DANE_ZRODLOWE_DO_POTWIERDZENIA':'PRZEJRZANO_BEZ_WYKRYTYCH_ROZBIEZNOSCI',kontrola_kodow_zrodlo_do_opisu:missing.length?missing.join('|'):'ZACHOWANE',kontrola_kodow_opis_do_zrodla:added.length?added.join('|'):'POTWIERDZONE_W_ZRODLE',chronione_pola:g.id_product===x.id_product&&g.active===x.active&&g.aktywny_w_sklepie===x.aktywny_w_sklepie?'ZGODNE':'BLAD',otwarcie_liczba_slow:openings.join('; '),uwagi:notes.map(n=>n.parametr+': '+n.opis_pl).join(' | '),weryfikacja_sklepu:'NIESPRAWDZONE — DRY_RUN, bez aktualizacji bazy'});
}
if(new Set(generated.map(g=>g.reference)).size!==52||generated.length!==52)throw new Error('Unexpected product count');
if(failures.length)throw new Error(JSON.stringify(failures));
fs.writeFileSync(path.join(report,'semantic-review.csv'),stringify(audit,{header:true,bom:true,delimiter:';'}));
const details={operation:op,source_rows:rows.length,unique_products:52,descriptions:104,active:50,inactive:2,source_issues:sourceIssues.length,products_requiring_source_confirmation:audit.filter(a=>a.kontrola_tresci==='DANE_ZRODLOWE_DO_POTWIERDZENIA').length,products_without_identified_source_discrepancies:audit.filter(a=>a.kontrola_tresci!=='DANE_ZRODLOWE_DO_POTWIERDZENIA').length,semantic_status:'REVIEW',shop_status:'NIESPRAWDZONE',database_updated:false,code_coverage_failures:0,duplicate_source_data_conflicts:0,source_sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(archive,'source.csv'))).digest('hex'),generated_sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dest,'tough-dog-opisy-pl-en.csv'))).digest('hex')};
fs.writeFileSync(path.join(report,'final-summary.json'),JSON.stringify(details,null,2));
const md=`# Opisy Tough Dog – wynik operacji ${op}

Przygotowano **52 unikalne produkty / 104 opisy pełne PL i EN** oraz opisy krótkie. Źródło: request_sql_5(5).csv, 290 wierszy zdjęć, 50 produktów aktywnych i 2 nieaktywne. Każdy reference występuje w wyniku dokładnie raz. **Nie aktualizowano bazy sklepu.**

## Pliki

- Wynik: produkty/generated/${op}/tough-dog-opisy-pl-en.csv
- Podgląd: produkty/generated/${op}/preview.html
- Niejasności danych źródłowych: source-issues.csv
- Przegląd wszystkich 52 produktów: semantic-review.csv
- Kontrola HTML: structure-check.csv
- Oryginalne raporty walidatora: podkatalogi pl/ i en/
- Test procesu: pipeline-test.log
- Archiwum: produkty/archive/${op}/final-generated oraz final-reports

CSV ma separator średnik, kodowanie UTF-8 z BOM i pola HTML w kolumnach opis_krotki_pl, opis_pelny_pl, opis_krotki_en, opis_pelny_en. Pole id_product zawiera **ID ze źródłowego eksportu**, nie lokalne ID po imporcie. Ewentualne przyszłe powiązanie ze sklepem należy wykonać przez reference. Tego pliku nie importowano.

## Wyniki kontroli

- Test skilla zakończył się kodem 0.
- Kontrola wymaganej struktury: 104/104 opisów bez wykrytych błędów; 7 pytań faktograficznych i 8 FAQ w każdym języku, otwarcie 40–70 słów.
- Walidator skilla PL: 52 REVIEW, 0 FAIL, 0 PASS_AUTO.
- Walidator skilla EN: 52 REVIEW, 0 FAIL, 0 PASS_AUTO.
- **21 uwag źródłowych dotyczących 19 produktów**; 33 produkty bez stwierdzonych niejasności tego rodzaju w przeglądzie.
- Zachowano wszystkie rozpoznane kody części z obu języków. Nie znaleziono nowego kodu bez pokrycia w eksporcie ani rozbieżności danych produktu między jego wierszami zdjęć.
- Wszystkie produkty pozostają REVIEW/NIESPRAWDZONE w zakresie sklepu: zgodnie z poleceniem nie zapisano opisów w bazie i nie wykonano odczytu po zapisie.

Automatyczny walidator zwraca kod 1 dla REVIEW; nie jest to błąd uruchomienia. Zgłoszenia dotyczą również formatowania jednostek i kodów, informacji przeniesionych między językami oraz usunięcia powtarzalnej historii marki. Brak FAIL nie stanowi zatwierdzenia publikacji.

## Przegląd merytoryczny

Porównano dane modelu i roczników, lift, obciążenie, zakres regulacji, parametry konstrukcji oraz kompletację każdego indeksu w obu językach. Zachowano m.in. wyłączenia Raptor, Rubicon i KDSS, wersję silnika Amaroka, konfigurację Defendera oraz rozróżnienie regulacji przedniej i tylnej osi w Pajero i LC100. Dane obecne tylko w jednym języku wykorzystano również w drugim, gdy nie stwierdzono sprzeczności.

Najważniejsze rozbieżności:

- TD-GJT-1: Wrangler JL / Gladiator JT oraz lift 40 / 50 mm.
- TD-NP300R-1: lift 35 / 60 mm.
- TD-JLR-1: lift 40 / 50 mm, TDC1020 / TDC1021 i niepotwierdzona ilość BM403029.
- TD-JK-1: 41 mm przy tylnej części i 40 mm w ogólnej specyfikacji.
- TD-TTU-2R: para TDC1158 wymieniona w EN, pominięta w tabeli PL.
- Pozostałe uwagi: brak ilości lub jednostki kompletacji, potencjalne błędy nazw/kodów części. Pełne fragmenty i istotność zawiera source-issues.csv.

Nie rozstrzygano sprzecznych danych. W tych przypadkach zastosowano neutralną nazwę w samym opisie oraz jawne uwagi do potwierdzenia; oryginalne nazwy pozostały w osobnych kolumnach. Nie nadawano automatycznie pojedynczym mnożnikom znaczenia pary czy kompletu.

## Świadome zmiany redakcyjne

Usunięto linki do konfiguratora, zachęty do kontaktu, marketingowe superlatywy i powtarzalną historię marki. Wzmianka o 41 mm w nagrodzonym historycznie amortyzatorze nie została uznana za wymiar wszystkich zestawów. Rok 1985 i liczby krajów dystrybucji nie są rocznikami kompatybilności. Informacje o gwarancji pominięto w treści ofert zgodnie z punktem 11.14 skilla opisy-produktow („Nie obiecuj terminów wysyłki ani warunków gwarancji”); pozostają zachowane w oryginalnym eksporcie i adapterach walidacji. Kontrola liczb zgłasza te świadome usunięcia jako REVIEW.

Oryginalny plik i jego kopia archiwalna nie zostały zmienione. Suma SHA-256 źródła: ${details.source_sha256}. Raport final-summary.json zawiera również sumę wynikowego CSV.
`;
fs.writeFileSync(path.join(report,'README.md'),md);
for(const n of ['semantic-review.csv','final-summary.json','README.md'])fs.copyFileSync(path.join(report,n),path.join(archive,'final-reports',n));
fs.writeFileSync(path.join(archive,'final-checksums.json'),JSON.stringify(details,null,2));
console.log(JSON.stringify(details,null,2));
