const fs=require('fs'),path=require('path');
const {parse}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-parse/dist/cjs/sync.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const source='C:/Users/ZMIEN NAZWE 1/Downloads/Base__Produkty__CSV_Dystanse_4_2026-12-01_13_05.csv';
const row=parse(fs.readFileSync(source,'utf8'),{columns:true,delimiter:';',bom:true})[0];
if(row.produkt_sku!=='OREDK0-1')throw Error('Wrong product');
const fields={
opis:'<p><strong>Odsuń koła o 10 mm dzięki dystansom ORE4x4 OREDK0-1.</strong> Zestaw czterech dystansów pozwala zmienić położenie kół względem piast w pojeździe o zgodnych parametrach mocowania.</p><p>Grubość 10 mm, otwór 111 mm oraz obsługa rozstawów <strong>5x139,7 i 6x139,7 mm</strong> to najważniejsze parametry tego kompletu. W jednej paczce otrzymujesz cztery dystanse do kół.</p>',
opis_dodatkowy_1:'<ul><li><strong>Grubość 10 mm:</strong> określa odsunięcie koła od powierzchni piasty.</li><li><strong>Dwa rozstawy śrub:</strong> 5x139,7 oraz 6x139,7 mm umożliwiają dobór do dwóch wskazanych układów mocowania.</li><li><strong>Otwór 111 mm:</strong> konkretny wymiar, który możesz porównać z parametrami swojego pojazdu.</li><li><strong>Komplet 4 sztuk:</strong> cztery dystanse w jednym zestawie.</li></ul>',
opis_dodatkowy_2:'<p>Dystanse służą do odsunięcia kół od piast. W danych produktu dla rozstawu <strong>5x139,7 mm</strong> wymieniono Suzuki Jimny, Vitara, Samurai, Grand Vitara, UAZ, GAZ i Daihatsu Rocky. Nazwa produktu zawiera również oznaczenie JB74. Dla <strong>6x139,7 mm</strong> wskazano marki Toyota, Nissan i Mitsubishi, bez dokładnych modeli i roczników.</p><p>Lista nie potwierdza zgodności z każdą wersją tych pojazdów. Przed zakupem należy potwierdzić dopasowanie do konkretnej wersji auta; sam rozstaw śrub nie przesądza o zgodności.</p>',
opis_dodatkowy_3:'<ul><li><strong>Producent:</strong> ORE4x4.</li><li><strong>Indeks:</strong> OREDK0-1.</li><li><strong>Rodzaj:</strong> dystanse do kół.</li><li><strong>Grubość dystansu:</strong> 10 mm.</li><li><strong>Rozstawy śrub:</strong> 5x139,7 i 6x139,7 mm.</li><li><strong>Średnica otworu:</strong> 111 mm.</li><li><strong>Zawartość zestawu:</strong> 4 dystanse.</li></ul>',
opis_dodatkowy_4:'<p><strong>Czy zestaw zawiera jeden dystans?</strong><br>Nie, oferta obejmuje komplet czterech dystansów o grubości 10 mm każdy.</p><p><strong>Czy pasują do każdego auta z rozstawem 6x139,7 mm?</strong><br>Sam rozstaw nie wystarcza do potwierdzenia dopasowania. Dane wskazują marki Toyota, Nissan i Mitsubishi, ale nie określają wszystkich zgodnych wersji.</p><p><strong>Czy w komplecie są elementy mocujące?</strong><br>Opis źródłowy potwierdza cztery dystanse. Nie potwierdza obecności śrub ani nakrętek.</p>'
};
const lengths=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.length]));
if(Object.values(lengths).some(n=>n>1000||n===0))throw Error('Length');
const dir=path.join(__dirname,'base-test-OREDK0-1');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'opis-testowy.csv'),stringify([{...row,...fields}],{header:true,delimiter:';',bom:true}));
const actual=parse(fs.readFileSync(path.join(dir,'opis-testowy.csv'),'utf8'),{columns:true,delimiter:';',bom:true})[0];
for(const key of Object.keys(row))if(actual[key]!== (fields[key]??row[key]))throw Error('Roundtrip mismatch');
fs.writeFileSync(path.join(dir,'walidacja.json'),JSON.stringify({produkt_id:row.produkt_id,sku:row.produkt_sku,lengths,status:'REVIEW',note:'Materiał: nazwa i opis wskazują stal, opis_dodatkowy_1 aluminium 6061 T6. W nowych polach pominięto deklarację materiału. Zachowana nazwa źródłowa nadal zawiera stal. Wersja testowa, niegotowa do publikacji bez potwierdzenia materiału. Pominięto nieudokumentowane ogólniki o testach i zespołach rajdowych.',other_columns_unchanged:true},null,2));
fs.writeFileSync(path.join(dir,'podglad.md'),Object.entries(fields).map(([key,value])=>'### '+key+' ('+lengths[key]+' znaków)\n\n'+value).join('\n\n'));
console.log(JSON.stringify({dir,lengths,status:'REVIEW'},null,2));
