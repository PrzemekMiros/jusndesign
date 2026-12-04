/* Offline generation only: no database, HTTP or shop bootstrap. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const {rows,unique,txt,kit}=require('./description-facts.cjs');
const op='20261201-092528-1844fa';
const out=path.resolve('.work-publish/descriptions-'+op);
fs.mkdirSync(out,{recursive:true});
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const p=s=>'<p>'+s+'</p>', b=s=>'<strong>'+esc(s)+'</strong>';
const h=(s,n=3)=>`<h${n}>✅ ${esc(s)}</h${n}>`;
const ul=a=>'<ul>'+a.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
const pair=(pl,en)=>({pl,en});
const vehicleData=[
['Ford Ranger T9 2022+','Ford Ranger T9 2022+'],['Isuzu D-Max 2020+','Isuzu D-Max 2020+'],['Isuzu D-Max 2016–2020','Isuzu D-Max 2016–2020'],
['Land Rover Defender 90, benzyna; tuleja Panharda 14 mm i stożkowa dolna tylna tuleja amortyzatora','Land Rover Defender 90, petrol; 14 mm Panhard bushing and tapered rear lower shock bushing'],
['Suzuki Jimny JB74, 5 drzwi','Suzuki Jimny JB74, 5-door'],['Suzuki Jimny JB74, 5 drzwi','Suzuki Jimny JB74, 5-door'],['Toyota Tundra 2022+','Toyota Tundra 2022+'],
['Suzuki Jimny JB74 2019+','Suzuki Jimny JB74 2019+'],['Suzuki Jimny JB74','Suzuki Jimny JB74'],
['Do potwierdzenia: Wrangler JL w PL, Gladiator JT w nazwie EN','To be confirmed: Wrangler JL in Polish data, Gladiator JT in the English title'],
['JAC T9','JAC T9'],['Nissan Patrol po 2000 r.','Nissan Patrol after 2000'],['Toyota Land Cruiser LC250','Toyota Land Cruiser LC250'],['VW Amarok 2022+','VW Amarok 2022+'],
['RAM 1500 DS 2013–2019','RAM 1500 DS 2013–2019'],['Suzuki Jimny JB74, 5 drzwi','Suzuki Jimny JB74, 5-door'],['Isuzu D-Max 2012–2016','Isuzu D-Max 2012–2016'],['Ford Ranger P8','Ford Ranger P8'],
['Suzuki Jimny 1998–2018','Suzuki Jimny 1998–2018'],['Toyota Land Cruiser LC78','Toyota Land Cruiser LC78'],['Suzuki Jimny JB74','Suzuki Jimny JB74'],['Suzuki Jimny JB74','Suzuki Jimny JB74'],
['Toyota Land Cruiser LC80','Toyota Land Cruiser LC80'],['VW Amarok 2010–2022, silnik 2,0','VW Amarok 2010–2022, 2.0L engine'],['Nissan Patrol od 2000 r., wersja z ABS','Nissan Patrol from 2000, ABS version'],
['Toyota Land Cruiser LC100 IFS Diesel','Toyota Land Cruiser LC100 IFS Diesel'],['Toyota Land Cruiser LC100 IFS, benzyna','Toyota Land Cruiser LC100 IFS, petrol'],
['Toyota Land Cruiser LC300: GX, GXL, VX, Sahara, Sahara ZX','Toyota Land Cruiser LC300: GX, GXL, VX, Sahara, Sahara ZX'],['Toyota Land Cruiser LC200: GX, GXL, VX','Toyota Land Cruiser LC200: GX, GXL, VX'],
['Toyota Land Cruiser LC200: GX, GXL, VX','Toyota Land Cruiser LC200: GX, GXL, VX'],['Toyota Tundra 2007–2021','Toyota Tundra 2007–2021'],['Toyota Land Cruiser 90/95, J9 / LC95','Toyota Land Cruiser 90/95, J9 / LC95'],
['Mitsubishi Pajero od 05/2000','Mitsubishi Pajero from 05/2000'],['Mitsubishi Pajero od 05/2000','Mitsubishi Pajero from 05/2000'],['Nissan Navara NP300 07/2015–11/2020','Nissan Navara NP300 07/2015–11/2020'],
['Nissan Navara NP300 07/2015–11/2020','Nissan Navara NP300 07/2015–11/2020'],['Nissan Navara D40 12/2005–2015','Nissan Navara D40 12/2005–2015'],['Jeep Wrangler JL 2018+, bez wersji Rubicon','Jeep Wrangler JL 2018+, excluding Rubicon'],
['Jeep Wrangler JK 2007–2018, wersja 5-drzwiowa','Jeep Wrangler JK 2007–2018, 5-door version'],['Nissan Patrol od 2000 r.','Nissan Patrol from 2000'],['Nissan Patrol od 2000 r.','Nissan Patrol from 2000'],
['Nissan Patrol od 2000 r., wersja z ABS','Nissan Patrol from 2000, ABS version'],['Toyota Hilux Revo od 10/2015','Toyota Hilux Revo from 10/2015'],['Toyota Hilux Revo od 10/2015','Toyota Hilux Revo from 10/2015'],
['Toyota Hilux Vigo 04/2005–2015','Toyota Hilux Vigo 04/2005–2015'],['Toyota Hilux Vigo 04/2005–05/2015','Toyota Hilux Vigo 04/2005–05/2015'],
['Toyota Land Cruiser 150, 2009–2024, 5 drzwi, bez KDSS','Toyota Land Cruiser 150, 2009–2024, 5-door, excluding KDSS'],['Toyota Land Cruiser Prado 150','Toyota Land Cruiser Prado 150'],
['Toyota Land Cruiser LC120, 2002–2009, 5 drzwi, fabryczne sprężyny śrubowe','Toyota Land Cruiser LC120, 2002–2009, 5-door, factory coil springs'],['Toyota Land Cruiser LC120, 5 drzwi','Toyota Land Cruiser LC120, 5-door'],
['Suzuki Jimny 1998–2018','Suzuki Jimny 1998–2018'],['Suzuki Jimny JB74','Suzuki Jimny JB74']
];
const issues=[];
function issue(x,param,original,pl,en,severity='MEDIUM'){
 issues.push({id_product:x.id_product,reference:x.reference,nazwa:x.nazwa_pl,parametr:param,oryginal:original,opis_pl:pl,opis_en:en,rodzaj:'NIEJEDNOZNACZNOSC_ZRODLA',istotnosc:severity,status:'REVIEW'});
 return pair(pl,en);
}
const tech={
adjust:[pair('Średnica wewnętrzna amortyzatora: 40 mm','Shock absorber bore: 40 mm'),pair('Średnica obudowy: 60 mm','Body diameter: 60 mm'),pair('Chromowane tłoczysko: 18 mm','Chrome-plated piston rod: 18 mm'),pair('Olej wysokotemperaturowy, do różnych warunków pogodowych','High-temperature, all-weather oil'),pair('Mikrokomórkowy wkład Foam Cell','Microcellular Foam Cell insert'),pair('Zewnętrzna regulacja tłumienia: 9 stopni','External damping adjustment: 9 settings'),pair('Dodatkowe spawy na mocowaniach i oczkach','Additional welds on mounting pins and eyelets')],
fixed:[pair('Konstrukcja dwururowa','Twin-tube construction'),pair('Olej odporny na wysokie temperatury i zmienne warunki pogodowe','High-temperature, all-weather oil'),pair('Podwójnie chromowane tłoczysko: 18 mm','Double chrome-plated piston rod: 18 mm'),pair('Dodatkowe spawy na mocowaniach i oczkach','Additional welds on mounting pins and eyelets'),pair('Wielostopniowe zawory czułe na prędkość','Multi-stage, velocity-sensitive valving'),pair('Uszczelnienie tłoczyska i uszczelka wielowargowa','Piston rod wiper seal and multi-lip seal'),pair('Hydrauliczny ogranicznik odbicia','Hydraulic rebound stop'),pair('Technologia Foam Cell ograniczająca napowietrzanie oleju','Foam Cell technology to reduce oil aeration')],
big:[pair('Średnica wewnętrzna amortyzatora: 45 mm','Shock absorber bore: 45 mm'),pair('Średnica obudowy: 70 mm','Body diameter: 70 mm'),pair('Chromowane tłoczysko: 22 mm','Chrome-plated piston rod: 22 mm'),pair('Olej wysokotemperaturowy, do różnych warunków pogodowych','High-temperature, all-weather oil'),pair('Mikrokomórkowy wkład Foam Cell','Microcellular Foam Cell insert'),pair('Zewnętrzna regulacja tłumienia: 9 stopni','External damping adjustment: 9 settings'),pair('Dodatkowe spawy na mocowaniach i oczkach','Additional welds on mounting pins and eyelets'),pair('Plastikowa osłona przeciwpyłowa ABS','ABS plastic dust cover'),pair('Zewnętrzna uszczelka przeciwpyłowa','External dust wiper seal'),pair('Wewnętrzny ogranicznik uderzeń i prowadnica tłoczyska','Internal bump stop and piston rod guide'),pair('Wewnętrzna tuleja DU ograniczająca wpływ obciążeń bocznych na uszczelnienia','Internal DU bushing helping protect seals from side loads')],
ralph:[pair('Średnica wewnętrzna amortyzatora: 50 mm','Shock absorber bore: 50 mm'),pair('Średnica obudowy: 70 mm','Body diameter: 70 mm'),pair('Podwójnie chromowane tłoczysko: 20 mm','Double chrome-plated piston rod: 20 mm'),pair('Olej wysokotemperaturowy, do różnych warunków pogodowych','High-temperature, all-weather oil'),pair('Dodatkowe spawy na mocowaniach i oczkach','Additional welds on mounting pins and eyelets'),pair('Wielostopniowe zawory czułe na prędkość','Multi-stage, velocity-sensitive valving'),pair('Uszczelnienie tłoczyska i uszczelka wielowargowa','Piston rod wiper seal and multi-lip seal'),pair('Hydrauliczny ogranicznik odbicia','Hydraulic rebound stop')]
};
function clean(s){return s.replace(/\s+/g,' ').replace(/resora(?=TD)/g,'resora ').replace(/piórowy(?=FS)/g,'piórowy ').replace(/przódni/g,'przedni').replace(/Amoztyzator/g,'Amortyzator').replace(/Big Bore45/g,'Big Bore 45').replace(/Drązek|Drąek/g,'Drążek').replace(/danharda/g,'Panharda').replace(/\bpan[hH]arda/g,'Panharda').replace(/Amortyzator regulacją/g,'Amortyzator z regulacją').replace(/Spreżyny/g,'Sprężyny').replace(/GREASABLE PINS REAR/g,'smarowalny tylny').replace(/GREASABLE SHACKLES REAR/g,'smarowalne tylne').replace(/([a-ząćęłńóśźż])(?=smarow)/g,'$1 ').replace(/[,\.]$/,'').trim();}
const products=[];
unique.forEach((x,i)=>{
 const raw=txt([x.nazwa_pl,x.nazwa_en,x.opis_krotki_pl,x.opis_pelny_pl,x.opis_krotki_en,x.opis_pelny_en].join(' '));
 let kp=kit(x,'pl').map(clean),ke=kit(x,'en').map(clean);
 if(x.reference==='TD-SJ-40-1')kp=kp.slice(-5);
 if(x.reference==='TD-SJ-80-1'){ke=ke.flatMap(s=>s.split(/(?=Crossmember Drop Kit)/)).map(clean);}
 const notes=[];
 const profile=x.reference==='TD-L200RAL-1R'?'ralph':x.reference==='TD-THV-1'?'fixed':/Big Bore/i.test(x.nazwa_pl+x.nazwa_en)?'big':/9(?:-|ciostopniowa| etap| adjustable| Regulacja| stopn)/i.test(raw)?'adjust':'fixed';
 const mixed=x.reference.startsWith('TD-LC100-');
 const actualProfile=mixed?'big':profile;
 let spec=tech[actualProfile].map(v=>({...v}));
 // English source confirms the 45 mm bore of the rear Big Bore units in LC100 kits.
 if(x.reference==='TD-JLR-1')spec.push(...tech.fixed.filter((v,j)=>[0,4,5,6].includes(j)));
 // The technical block for mixed kits is explicitly scoped to the adjustable axle.
 const scope=mixed?pair('Poniższe parametry dotyczą regulowanych amortyzatorów tylnych Foam Cell. Z przodu zastosowano amortyzatory Ralph.','The following specifications refer to the adjustable rear Foam Cell shocks. Ralph shocks are fitted at the front.'):
 x.reference==='TD-MP-40-1R'?pair('Poniższe parametry dotyczą przednich amortyzatorów z regulacją. Tylne FC41148 są bez regulacji.','The following specifications refer to the adjustable front shocks. The rear FC41148 shocks are non-adjustable.'):pair('Parametry konstrukcji amortyzatorów zastosowanych w zestawie.','Construction specifications for the shock absorbers used in this kit.');
 let lift=(x.nazwa_pl.match(/\+\s*(\d+)\s*mm/i)||[])[1];
 const conflictLift=['TD-GJT-1','TD-NP300R-1','TD-JLR-1'].includes(x.reference);
 const adjusted=actualProfile==='adjust'||actualProfile==='big';
 const technology=mixed?pair('Ralph z przodu; regulowany Foam Cell z tyłu','Ralph front; adjustable Foam Cell rear'):actualProfile==='ralph'?pair('Ralph','Ralph'):actualProfile==='big'?pair('Big Bore Foam Cell','Big Bore Foam Cell'):pair('Foam Cell','Foam Cell');
 const adjustment=mixed?pair('9-stopniowa regulacja z tyłu','9-setting rear damping adjustment'):x.reference==='TD-MP-40-1R'?pair('9-stopniowa regulacja z przodu; tył bez regulacji','9-setting front adjustment; non-adjustable rear'):adjusted?pair('9-stopniowa zewnętrzna regulacja tłumienia','9-setting external damping adjustment'):pair('Charakterystyka amortyzatorów '+technology.pl,technology.en+' damping design');
 if(x.reference==='TD-TTU-2R'){
  kp.push('Sprężyny śrubowe tylne TDC1158 — 1 para');
  notes.push(issue(x,'Zawartość PL/EN','PL: TOY-028 i BM403066; EN: dodatkowo TDC1158 x 1 pair','Wersja angielska wymienia dodatkowo parę sprężyn TDC1158. Potwierdź kompletację; pozycję zachowano w obu opisach.','The English data additionally lists one pair of TDC1158 springs. Confirm the kit contents; this item is retained in both descriptions.','HIGH'));
 }
 if(x.reference==='TD-RT9-1')notes.push(issue(x,'Funkcja TDSP-030','PL: dystans przekładni; EN: Differential Drop Spacer','Potwierdzenia wymaga funkcja dystansu TDSP-030: opis PL wskazuje przekładnię, opis EN mechanizm różnicowy.','Confirm the function of spacer TDSP-030: the Polish text refers to the gear assembly, while the English text calls it a differential drop spacer.','HIGH'));
 if(x.reference==='TD-GJT-1')notes.push(issue(x,'Model pojazdu i lift','PL: Jeep Wrangler JL +40 mm; nazwa EN: Jeep Gladiator JT +50 mm; krótki EN: 40 mm','Niepotwierdzone zastosowanie i lift: dane PL wskazują Jeep Wrangler JL i +40 mm, a nazwa EN Jeep Gladiator JT i +50 mm. Nie wybieraj zestawu do pojazdu bez rozstrzygnięcia tej rozbieżności.','Vehicle application and lift are unconfirmed: Polish data specifies Jeep Wrangler JL and +40 mm, whereas the English title specifies Jeep Gladiator JT and +50 mm. Resolve this discrepancy before selecting the kit.','CRITICAL'));
 if(x.reference==='TD-NP300R-1')notes.push(issue(x,'Lift','Nazwa PL/EN: +35 mm; opis krótki PL/EN: 60 mm','Wysokość podniesienia wymaga potwierdzenia: nazwa podaje +35 mm, a opis zestawu 60 mm.','Lift height requires confirmation: the title states +35 mm, while the kit description states 60 mm.','CRITICAL'));
 if(x.reference==='TD-JLR-1')notes.push(issue(x,'Lift, tylne sprężyny i ilość BM403029','PL: +50 mm, BM403029 2*, wzmianka TDC1021; EN: 40 mm; lista części TDC1020','Potwierdź lift: w danych występują +50 mm i 40 mm. Liczba tylnych BM403029 ma w PL zapis 2* bez jednoznacznego potwierdzenia; EN pomija ilość. Lista sprężyn podaje TDC1020, ale w treści występuje również TDC1021 — oznaczenie wymaga potwierdzenia.','Confirm the lift: the data contains both +50 mm and 40 mm. Rear BM403029 quantity is marked 2* in Polish and omitted in English. The spring list specifies TDC1020, but the text also mentions TDC1021; confirm the correct code.','CRITICAL'));
 if(x.reference==='TD-JK-1')notes.push(issue(x,'Średnica amortyzatora tylnego','BM401463: 41 mm w kompletacji; ogólny otwór: 40 mm','Potwierdź parametr tylnego BM401463: lista elementów podaje 41 mm, a ogólna specyfikacja otwór 40 mm.','Confirm the rear BM401463 dimension: the contents list states 41 mm, while the general bore specification states 40 mm.','HIGH'));
 if(x.reference==='TD-120R-1')notes.push(issue(x,'Indeks w treści','reference: TD-120R-1; fragment opisu: TD-10R-1','W polu reference występuje TD-120R-1, a w części starego opisu TD-10R-1. Opis przypisano według reference; rozbieżność wymaga potwierdzenia.','The reference field contains TD-120R-1, while part of the old description says TD-10R-1. This description is assigned by the reference field; the discrepancy needs confirmation.','HIGH'));
 if(x.reference==='TD-SJ-5')notes.push(issue(x,'Kod tylnego amortyzatora','FC310014 w PL i EN','Potwierdź oznaczenie tylnego amortyzatora FC310014; zachowano zapis źródłowy.','Confirm rear shock code FC310014; the source spelling has been retained.'));
 if(x.reference==='TD-DM-1')notes.push(issue(x,'Kod tylnego amortyzatora','M401382 w PL i EN','Potwierdź oznaczenie tylnego amortyzatora M401382; zachowano zapis źródłowy.','Confirm rear shock code M401382; the source spelling has been retained.'));
 if(x.reference==='TD-JCT9')notes.push(issue(x,'Typ elementu TDUK-067','Zestaw śrub mocujących TDUK-067','Potwierdź typ elementu TDUK-067, opisanego jako zestaw śrub mocujących.','Confirm the type of component TDUK-067, described as a mounting bolt kit.','HIGH'));
 if(x.reference==='TD-THR-1')notes.push(issue(x,'Typ elementu TDGP-668','PL: wieszak resora; EN: Leaf Spring Shackle Kit','Potwierdź nazwę i funkcję TDGP-668, opisanego w tym zestawie jako wieszak resora.','Confirm the name and function of TDGP-668, described in this kit as a leaf spring shackle.','HIGH'));
 if(x.reference==='TD-SJ-60-1')notes.push(issue(x,'Jednostka ilości amortyzatorów','FC31001 x 1; FC31003 x 1','Dla FC31001 i FC31003 podano x 1. Potwierdź, czy ilość odnosi się do sztuki czy kompletu; nie przyjęto automatycznie dwóch sztuk.','FC31001 and FC31003 are listed as x 1. Confirm whether this means an individual unit or a set; a quantity of two has not been assumed.','HIGH'));
 const noQty=s=>!/(?:[x×]\s*\d|\d\s*[x×]|[–—]\s*\d(?:\s|$|\*)|\b\d\s*(?:szt|komplet|para|zestaw|pair|set))/i.test(s);
 const missing=[...kp.filter(noQty),...ke.filter(noQty)];
 if(missing.length)notes.push(issue(x,'Ilości w kompletacji',missing.join(' | '),'Dla części pozycji nie podano ilości: '+missing.slice(0,kp.filter(noQty).length||missing.length).join('; ')+'. Potwierdź liczbę sztuk lub kompletów.','Some source entries have no stated quantity for components identified by: '+[...new Set(missing.flatMap(s=>s.match(/\b[A-Z][A-Z0-9-]*\d[A-Z0-9/.-]*/g)||[]))].join(', ')+'. Confirm the number of units or sets.','HIGH'));
 const exclusions=[];
 if(x.reference==='TD-RT9-1')exclusions.push(pair('Zestaw nie pasuje do Forda Rangera T9 Raptor.','Not compatible with Ford Ranger T9 Raptor.'));
 if(x.reference==='TD-JLR-1')exclusions.push(pair('Zestaw nie pasuje do wersji Rubicon.','Not compatible with Rubicon models.'));
 if(x.reference==='TD-150R-1')exclusions.push(pair('Zestaw nie pasuje do pojazdów z systemem KDSS.','Not compatible with vehicles equipped with KDSS.'));
 if(x.reference==='TD-AM20-1R')exclusions.push(pair('Przednie amortyzatory BM404730 pasują tylko do sprężyn Tough Dog, a przednie sprężyny TDC110HL tylko do amortyzatorów Tough Dog.','Front BM404730 shocks are compatible only with Tough Dog springs, and front TDC110HL springs only with Tough Dog shocks.'));
 const load=pair('Dodatkowe wyposażenie: 0–300 kg','Additional equipment load: 0–300 kg');
 const winch=x.reference!=='TD-L200RAL-1R';
 const loadDetail=pair(winch?'Konfiguracja dla samochodu z przednią wyciągarką'+(x.reference==='TD-78-1R'?' i stalowym zderzakiem':'')+' oraz dodatkowym wyposażeniem o masie 0–300 kg.':'Konfiguracja zawieszenia oznaczona zakresem dodatkowego obciążenia 0–300 kg.',winch?'Configured for a vehicle with a front-mounted winch'+(x.reference==='TD-78-1R'?' and steel front bumper':'')+' and 0–300 kg of additional equipment.':'Suspension configuration specified for 0–300 kg of additional load.');
 const v=pair(...vehicleData[i]);
 const lf=conflictLift?pair('Lift wymaga potwierdzenia','Lift requires confirmation'):pair((/około|approximately|about 40/i.test(raw)?'Około ':'')+'+'+lift+' mm',(/około|approximately|about 40/i.test(raw)?'Approximately ':'')+'+'+lift+' mm');
 products.push({x,raw,kp,ke,spec,scope,notes,exclusions,v,lf,technology,adjustment,adjusted,profile:actualProfile,mixed,load,loadDetail,winch,conflictLift});
});
function render(d,lang){
 const en=lang==='en',s=(pl,eng)=>en?eng:pl,g=v=>v[lang],k=en?d.ke:d.kp;
 const x=d.x,v=g(d.v),technology=g(d.technology),lift=g(d.lf),adjustment=g(d.adjustment);
 const name=d.conflictLift?s('Zestaw zawieszenia Tough Dog '+x.reference,'Tough Dog '+x.reference+' suspension kit'):x['nazwa_'+lang];
 const lead=s(`${name} to zestaw elementów przedniego i tylnego zawieszenia, przeznaczony do modyfikacji samochodu w opisanej konfiguracji obciążenia. Zastosowane rozwiązanie ${technology} odpowiada za pracę amortyzatorów, a wymienione części tworzą konfigurację o indeksie ${x.reference}. Przy doborze uwzględnij model pojazdu, wyposażenie oraz zakres zastosowania wskazany w specyfikacji.`,`${name} includes front and rear suspension components for the stated vehicle and load configuration. Its ${technology} shock absorber design works together with the listed components under kit reference ${x.reference}. Match the vehicle specification, fitted equipment and intended load to the application details before purchase.`);
 const features=['Tough Dog',technology,lift,adjustment,g(d.load),s('Elementy przodu i tyłu','Front and rear components')];
 const basics=[pair('Producent: Tough Dog','Manufacturer: Tough Dog'),pair('Indeks: '+x.reference,'Reference: '+x.reference),pair('Typ: zestaw zawieszenia','Type: suspension kit'),pair('Zastosowanie: '+d.v.pl,'Application: '+d.v.en),pair('Podniesienie: '+d.lf.pl,'Lift: '+d.lf.en),d.load];
 let html=p(features.map(f=>'✅ '+b(f)).join(' | '))+p('⭐⭐⭐⭐⭐')+p(esc(lead).replace(esc(x.reference),b(x.reference)))+ul(basics.map(t=>b(g(t))));
 html+=h(s('Zestaw do określonej konfiguracji pojazdu','A kit for the specified vehicle configuration'))+p(s('Dobór zawieszenia obejmuje model samochodu oraz jego wyposażenie. Zestaw łączy elementy dla obu osi.','Suspension selection depends on the vehicle model and its equipment. This kit brings together components for both axles.'))+ul([b(v),b(lift),esc(g(d.loadDetail)),...d.exclusions.map(t=>b(g(t)))]);
 html+=h(s('Konstrukcja amortyzatorów '+technology,technology+' shock absorber construction'))+p(esc(g(d.scope)))+ul(d.spec.slice(0,5).map(t=>b(g(t))));
 const foam=d.profile!=='ralph';
 html+=h(foam?s('Foam Cell i stabilność tłumienia','Foam Cell and damping consistency'):s('Ralph i praca pod obciążeniem','Ralph for loaded vehicles'));
 html+=p(foam?s('Wkład mikropiankowy ogranicza napowietrzanie oleju. Pomaga zachować charakterystykę tłumienia podczas intensywnej pracy zawieszenia.','The microcellular foam insert reduces oil aeration. It helps maintain damping performance during sustained suspension use.'):s('Amortyzatory Ralph wykorzystują dużą obudowę i otwór roboczy. Konstrukcję opisano jako przeznaczoną do obciążonych samochodów turystycznych i terenowych.','Ralph shocks use a large body and bore. Their design is intended for loaded touring and off-road vehicles.'));
 html+=ul(foam?[s('Mikrokomórki gazu we wkładzie piankowym.','Gas-filled microcells within the foam insert.'),s('Mniejsze ryzyko powstawania pęcherzyków w oleju.','Reduced formation of bubbles in the oil.'),s('Ograniczanie kawitacji i spadku skuteczności tłumienia.','Helps reduce cavitation and damping fade.')]:[s('Otwór roboczy: 50 mm.','Working bore: 50 mm.'),s('Obudowa: 70 mm.','Body: 70 mm.'),s('Tłoczysko podwójnie chromowane: 20 mm.','Double chrome-plated rod: 20 mm.')]);
 html+=h(s('Elementy dobrane w ramach zestawu','Components supplied as a kit'))+p(s('Wykaz obejmuje części zawieszenia i akcesoria wymienione dla tego indeksu. Oznaczenia pozwalają odróżnić tę konfigurację od podobnych zestawów.','The contents identify the suspension parts and accessories listed for this reference. Part numbers distinguish this configuration from similar kits.'))+ul(k.slice(0,Math.min(4,k.length)).map(b));
 html+=h(s('Dlaczego warto wybrać ten produkt?','Why choose this product?'),2);
 const benefits=[
 [s('Zawieszenie na obie osie','Front and rear suspension'),s('W zestawie wymieniono elementy przednie i tylne.','The kit lists components for both the front and rear.'),s('Możesz porównać zakres wymiany w jednej kompletacji.','You can assess the replacement components together in one kit.')],
 [s('Określona konfiguracja obciążenia','A defined load configuration'),g(d.load),s('Ułatwia dopasowanie zestawu do masy dodatkowego wyposażenia.','Helps match the kit to the weight of fitted accessories.')],
 [foam?'Foam Cell':'Ralph',foam?s('Mikropiankowy wkład ogranicza mieszanie gazu z olejem.','The microcellular insert limits gas mixing with the oil.'):s('Konstrukcja Ralph ma otwór 50 mm i obudowę 70 mm.','The Ralph design has a 50 mm bore and a 70 mm body.'),foam?s('Pomaga utrzymać tłumienie przy długotrwałym obciążeniu.','Helps maintain damping under sustained load.'):s('Rozwiązanie przeznaczone do obciążonych pojazdów wyprawowych.','A design intended for loaded touring vehicles.')],
 [d.adjusted?s('Możliwość regulacji tłumienia','Adjustable damping'):s('Praca zaworów amortyzatora','Shock absorber valving'),d.adjusted?adjustment:s('Wielostopniowe zawory reagują na prędkość pracy.','Multi-stage valving responds to movement velocity.'),d.adjusted?s('Pozwala zmieniać ustawienie odpowiednio do warunków jazdy.','Allows the setting to be changed for different driving conditions.'):s('Charakterystyka tłumienia wynika z konstrukcji zaworów.','The valve design governs the damping response.')],
 [s('Rozpoznawalne numery części','Identifiable part numbers'),s('Każda pozycja zachowuje oznaczenie podane w kompletacji.','Items retain the part numbers supplied in the contents list.'),s('Ułatwia sprawdzenie, czy porównujesz ten sam wariant zestawu.','Makes it easier to check that you are comparing the same kit configuration.')]
 ];
 for(const [title,a,z]of benefits)html+=h(title)+ul([esc(a),esc(z)]);
 html+=h(s('Pełna specyfikacja techniczna','Full technical specifications'),2)+ul([...basics.slice(0,3).map(t=>b(g(t))),b(s('Podniesienie względem zawieszenia seryjnego: ','Lift relative to factory suspension: ')+lift),b(s('Technologia: ','Technology: ')+technology),b(adjustment),esc(g(d.loadDetail))]);
 html+=h(s('Parametry amortyzatorów','Shock absorber specifications'))+p(esc(g(d.scope)))+ul(d.spec.map(t=>b(g(t))));
 html+=h(s('Kompatybilność','Compatibility'))+ul([b(v),...d.exclusions.map(t=>b(g(t)))]);
 html+=h(s('Zawartość zestawu','Kit contents'))+ul(k.map(b));
 html+=p(s('Ilości odnoszą się do pozycji w wykazie. Zapis „komplet” lub „para” zachowuje znaczenie podane przy danym elemencie; nie oznacza pojedynczej sztuki.','Quantities refer to the listed items. Where an item is described as a set or pair, that unit is retained rather than treated as one individual part.'));
 html+=h(s('Najważniejsze cechy produktu – pytania i odpowiedzi','Key product facts – questions and answers'),2);
 const geo=[
 [s('Czym jest ten produkt?','What is this product?'),s('To zestaw zawieszenia Tough Dog o indeksie ','This is a Tough Dog suspension kit with reference ')+x.reference+'.'],
 [s('Jakie jest zastosowanie zestawu?','What is the vehicle application?'),v+'.'],
 [s('Jak określono podniesienie zawieszenia?','What lift is specified?'),lift+'.'],
 [s('Jaką konstrukcję mają amortyzatory?','Which shock absorber design is used?'),technology+'. '+g(d.scope)],
 [s('Jak opisano obciążenie dodatkowe?','What additional load is specified?'),g(d.loadDetail)],
 [s('Jakie elementy wymieniono jako pierwsze w zestawie?','Which components head the kit list?'),k.slice(0,2).join('; ')+'.'],
 [s('Co wyróżnia charakterystykę amortyzatorów?','What defines the shock absorber response?'),adjustment+'.']
 ];
 for(const[q,a]of geo)html+=h(q)+p(esc(a));
 html+=h(s('FAQ – najczęściej zadawane pytania','FAQ – frequently asked questions'),2);
 const faq=[
 [s('Czy wystarczy dobrać zestaw według marki samochodu?','Is the vehicle make alone enough to select this kit?'),s('Nie. Porównaj dokładny model, generację i wersję pojazdu z listą kompatybilności. '+(d.exclusions.length?d.exclusions.map(g).join(' '):'Nie rozszerzaj zastosowania na inne wersje na podstawie podobnej nazwy.'),'No. Match the precise model, generation and vehicle specification to the compatibility list. '+(d.exclusions.length?d.exclusions.map(g).join(' '):'Do not infer fitment for other versions from a similar model name.'))],
 [s('Co oznacza zakres 0–300 kg?','What does the 0–300 kg range mean?'),s('Opisuje konfigurację dodatkowego wyposażenia przyjętą dla tego zestawu. Nie stanowi deklaracji zwiększenia dopuszczalnej masy całkowitej pojazdu.','It identifies the additional equipment load configuration specified for this kit. It is not a declaration of increased permitted gross vehicle weight.')],
 [s('Czy regulacja zmienia podany zakres obciążenia?','Does adjustment change the stated load range?'),d.adjusted?s('Regulacja dotyczy tłumienia amortyzatorów. Zakres dodatkowego obciążenia pozostaje elementem doboru sprężyn i całego zestawu.','Adjustment concerns shock absorber damping. The additional load range remains part of selecting the springs and overall kit.'):s('Dobieraj ten wariant według podanej konfiguracji obciążenia. Nie zakładaj możliwości zmiany nośności przez ustawienie amortyzatora.','Select this version according to its specified load configuration. Do not assume that changing a shock absorber setting changes the load rating.')],
 [s('Czy ilość jednego kompletu oznacza jedną część?','Does one set mean one individual part?'),s('Nie. Zachowaj jednostkę przypisaną do danej pozycji: sztukę, parę lub komplet. Jeżeli podano tylko mnożnik bez jednostki, nie przeliczaj go na liczbę pojedynczych elementów bez potwierdzenia.','No. Keep the unit specified for the item: an individual unit, pair or set. If only a multiplier is stated, confirm its meaning before converting it into an individual part count.')],
 [s('Czy zestaw obejmuje dodatkowe akcesoria spoza wykazu?','Are accessories outside the contents list included?'),s('Zakres dostawy określa lista elementów w specyfikacji. Nie należy zakładać obecności dodatkowych śrub, dystansów ani narzędzi, które nie zostały wymienione.','The contents list defines the stated supply. Do not assume that extra bolts, spacers or tools are included unless listed.')],
 [s('Jak porównać zestaw z innym wariantem Tough Dog?','How can I compare this with another Tough Dog kit?'),s('Porównaj indeks '+x.reference+', zastosowanie, obciążenie oraz numery poszczególnych części. Sam podobny lift nie oznacza identycznej kompletacji.','Compare reference '+x.reference+', application, load configuration and individual part numbers. A similar lift does not mean identical contents.')],
 [s('Czy opis podaje momenty dokręcania?','Does this description specify tightening torques?'),s('Nie podano momentów dokręcania dla elementów tego zestawu. Przy montażu korzystaj z instrukcji właściwych dla danych części i pojazdu.','Tightening torques for this kit are not specified here. Use the instructions applicable to the individual components and vehicle during installation.')],
 [foam?s('Dlaczego napowietrzanie oleju ma znaczenie?','Why does oil aeration matter?'):s('Do jakiej konfiguracji służą amortyzatory Ralph?','What configuration are Ralph shocks intended for?'),foam?s('Pęcherzyki gazu mogą pogarszać skuteczność tłumienia. Wkład Foam Cell pomaga ograniczyć ich powstawanie podczas intensywnej pracy.','Gas bubbles can reduce damping effectiveness. The Foam Cell insert helps limit their formation during intensive use.'):s('Opis konstrukcji wskazuje obciążone samochody turystyczne i terenowe. Nadal należy zachować podany zakres obciążenia i kompatybilność tego zestawu.','The design is described for loaded touring and off-road vehicles. The specified load range and application of this kit still apply.')]
 ];
 for(const[q,a]of faq)html+=h(q)+p(esc(a));
 if(d.notes.length)html+=h(s('Informacje wymagające potwierdzenia','Details requiring confirmation'),2)+ul(d.notes.map(t=>esc(g(t))));
 return {full:html,short:p(b(name))+p(esc(g(d.loadDetail)))+ul([b(technology),b(lift),b(v),...d.exclusions.map(t=>b(g(t)))]),name};
}
const generated=[];
function save(file,data){fs.writeFileSync(path.join(out,file),stringify(data,{header:true,delimiter:';',bom:true}));}
const structural=[];
for(const d of products){
 const pl=render(d,'pl'),en=render(d,'en');
 generated.push({id_product:d.x.id_product,reference:d.x.reference,active:d.x.active,aktywny_w_sklepie:d.x.aktywny_w_sklepie,nazwa_pl:d.x.nazwa_pl,nazwa_en:d.x.nazwa_en,nazwa_uzyta_w_opisie_pl:pl.name,nazwa_uzyta_w_opisie_en:en.name,opis_krotki_pl:pl.short,opis_pelny_pl:pl.full,opis_krotki_en:en.short,opis_pelny_en:en.full,opis_status:d.notes.length?'REVIEW_DANE_ZRODLOWE':'WYGENEROWANY',update_status:'DRY_RUN',shop_verified:'NIE',uwagi_pl:d.notes.map(n=>n.pl).join(' | '),uwagi_en:d.notes.map(n=>n.en).join(' | ')});
 save('tough-dog-opisy-pl-en.csv',generated);
 for(const [lang,r]of [['pl',pl],['en',en]]){
  const doc=c.load(r.full);let errors=[];
  if(doc('body').children().first().prop('tagName')!=='P'||!doc('p').first().text().startsWith('✅'))errors.push('opening');
  if((r.full.match(/⭐⭐⭐⭐⭐/g)||[]).length!==1)errors.push('stars');
  if(doc('h2,h3,h4').toArray().some(e=>!doc(e).text().startsWith('✅')))errors.push('heading');
  if(/<a|<script|✔|❌|https?:|skontaktuj|contact us|gwarancj|warranty/i.test(r.full))errors.push('forbidden');
  const main=doc('h2').toArray();
  const geo=main.find(e=>/Najważniejsze cechy|Key product facts/.test(doc(e).text()));
  const faq=main.find(e=>/FAQ/.test(doc(e).text()));
  if(doc(geo).nextUntil('h2').filter('h3').length!==7)errors.push('geo_count');
  if(doc(faq).nextUntil('h2').filter('h3').length!==8)errors.push('faq_count');
  structural.push({reference:d.x.reference,language:lang,status:errors.length?'FAIL':'PASS',errors:errors.join('|'),html_length:r.full.length});
 }
}
// Dedicated adapters retain every original non-description field, matching the validator's aliases.
for(const lang of ['pl','en']){
 const src=unique.map(x=>({...x,nazwa_produktu:x['nazwa_'+lang],opis_krotki:x['opis_krotki_'+lang],opis_pelny:x['opis_pelny_'+lang]}));
 const gen=unique.map((x,i)=>({...x,nazwa_produktu:x['nazwa_'+lang],opis_krotki:generated[i]['opis_krotki_'+lang],opis_pelny:generated[i]['opis_pelny_'+lang]}));
 save('validation-source-'+lang+'.csv',src);save('validation-generated-'+lang+'.csv',gen);
}
save('source-issues.csv',issues);save('structure-check.csv',structural);
fs.writeFileSync(path.join(out,'generation-manifest.json'),JSON.stringify({operation:op,source_rows:rows.length,unique_references:unique.length,generated_rows:generated.length,descriptions:generated.length*2,active:unique.filter(x=>x.aktywny_w_sklepie==='1').length,inactive:unique.filter(x=>x.aktywny_w_sklepie!=='1').length,source_sha256:crypto.createHash('sha256').update(fs.readFileSync('C:/Users/ZMIEN NAZWE 1/Downloads/request_sql_5(5).csv')).digest('hex'),products_with_source_issues:products.filter(d=>d.notes.length).map(d=>d.x.reference),structural_failures:structural.filter(x=>x.status==='FAIL'),database_updated:false},null,2));
fs.writeFileSync(path.join(out,'preview.html'),'<!doctype html><meta charset="utf-8"><title>Tough Dog – opisy PL / EN</title><style>body{font:16px/1.6 system-ui;max-width:1000px;margin:40px auto;padding:20px}article{border-top:4px solid #163b53;margin-top:60px}h2{color:#163b53}li{margin:5px 0}nav{columns:2}details{margin:20px 0}summary{cursor:pointer;font-size:1.3em}</style><h1>Tough Dog – 52 produkty, opisy PL i EN</h1><p>Wersja robocza. Bez aktualizacji bazy. Przypadki wymagające potwierdzenia znajdują się w CSV i przy opisach.</p><nav>'+generated.map((g,i)=>'<a href="#p'+i+'">'+esc(g.reference)+'</a><br>').join('')+'</nav>'+generated.map((g,i)=>'<article id="p'+i+'"><h1>'+esc(g.reference)+'</h1><details><summary>PL</summary>'+g.opis_pelny_pl+'</details><details><summary>EN</summary>'+g.opis_pelny_en+'</details></article>').join(''));
console.log(JSON.stringify({out,products:generated.length,sourceIssues:issues.length,structureFailures:structural.filter(s=>s.status==='FAIL').length}));
