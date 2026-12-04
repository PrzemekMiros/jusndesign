const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {unique,kit}=require('./description-facts.cjs');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const x=unique.find(r=>r.reference==='TD-SJ-5');
const op='trial-TD-SJ-5-'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'-'+crypto.randomBytes(2).toString('hex');
const dir=path.join(__dirname,op);fs.mkdirSync(dir);
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const p=s=>'<p>'+s+'</p>',h=(s,n=3,mark=true)=>`<h${n}>${mark?'✅ ':''}${s}</h${n}>`,ul=a=>'<ul>'+a.map(v=>'<li>'+v+'</li>').join('')+'</ul>';
const section=(title,intro,items)=>h(title)+p(intro)+ul(items);
const qa=(items,mark=true)=>items.map(([q,a])=>h(q,3,mark)+p(a)).join('');
const links={pl:'<a class="btn btn-default" href="https://www.toughdog.com.au/Kit-Builder.aspx" target="_blank" rel="noopener">Konfigurator</a>',en:'<a class="btn btn-default" href="https://www.toughdog.com.au/Kit-Builder.aspx" target="_blank" rel="noopener noreferrer">Configurator</a>'};
const quantitiesPL=[
 'Amortyzator przedni <strong>FC31001 × 2</strong>.',
 'Amortyzator tylny <strong>FC310014 × 2</strong>.',
 'Sprężyny przednie <strong>TDC1109 × 1</strong>.',
 'Sprężyny tylne <strong>TDC1005 × 1</strong>.',
 'Wzmacniane wahacze przednie <strong>TDCA-017 × 1</strong>.',
 'Przedni drążek Panharda <strong>TDPR-023 × 1</strong>.',
 'Tylny drążek Panharda <strong>TDPR-010 × 1</strong>.',
 'Wydłużane przewody hamulcowe <strong>TDBH-402 × 1</strong>.',
 'Dystans pompy ABS <strong>TDSP-016 × 1</strong>.',
 'Tuleje wahaczy tylnych <strong>TDUK-089 × 1</strong>.',
 'Dystans wału <strong>LSV5-1</strong> — ilość wymaga potwierdzenia.',
 'Dystans odboju tylnego <strong>TDSP-037</strong> — ilość wymaga potwierdzenia.',
 'Zestaw obniżający mocowanie belki poprzecznej ramy <strong>TDSP-018 × 1</strong>.'
];
const quantitiesEN=[
 'Front shock absorber <strong>FC31001 × 2</strong>.',
 'Rear shock absorber <strong>FC310014 × 2</strong>.',
 'Front coil springs <strong>TDC1109 × 1</strong>.',
 'Rear coil springs <strong>TDC1005 × 1</strong>.',
 'Heavy-duty front control arms <strong>TDCA-017 × 1</strong>.',
 'Front Panhard rod <strong>TDPR-023 × 1</strong>.',
 'Rear Panhard rod <strong>TDPR-010 × 1</strong>.',
 'Extended brake line kit <strong>TDBH-402 × 1</strong>.',
 'ABS pump spacer <strong>TDSP-016 × 1</strong>.',
 'Rear control arm bushing kit <strong>TDUK-089 × 1</strong>.',
 'Driveshaft spacer <strong>LSV5-1</strong> — quantity requires confirmation.',
 'Rear bump stop spacer <strong>TDSP-037</strong> — quantity requires confirmation.',
 'Crossmember drop kit <strong>TDSP-018 × 1</strong>.'
];
const introPL='<strong>Zestaw zawieszenia +60mm Jimny JB74 5 drzwi + wahacze przód</strong> Tough Dog TD-SJ-5 łączy amortyzatory Foam Cell, sprężyny oraz wzmacniane wahacze przednie do modernizacji zawieszenia Suzuki Jimny. Konfigurację dobrano do samochodu z przednią wyciągarką i dodatkowym wyposażeniem o masie <strong>0–300 kg</strong>. Wkład Foam Cell pomaga ograniczyć napowietrzanie oleju i utrzymać skuteczność tłumienia podczas intensywnej pracy w terenie.';
const introEN='<strong>Suzuki Jimny JB74 5-Door +60mm Suspension Lift Kit with Front Control Arms</strong> by Tough Dog combines Foam Cell shocks, springs and heavy-duty front control arms under reference TD-SJ-5. It is configured for a front-mounted winch and <strong>0–300 kg of additional equipment</strong>. The Foam Cell insert helps reduce oil aeration and maintain damping performance during demanding off-road use.';
let pl=p(['Lift +60 mm','Amortyzatory Foam Cell','Wzmacniane wahacze TDCA-017','Drążki Panharda przód i tył','Wydłużane przewody hamulcowe','Wyposażenie dodatkowe 0–300 kg'].map(s=>'✅ <strong>'+s+'</strong>').join(' | '))+p('⭐⭐⭐⭐⭐')+p(introPL)+ul([
 '<strong>Producent:</strong> Tough Dog.','<strong>Indeks zestawu:</strong> TD-SJ-5.','<strong>Pojazd:</strong> Suzuki Jimny JB74, wersja 5-drzwiowa.','<strong>Podniesienie:</strong> +60 mm względem seryjnego zawieszenia.','<strong>Konfiguracja:</strong> przednia wyciągarka i dodatkowe wyposażenie 0–300 kg.','<strong>Tłoczysko amortyzatora:</strong> 18 mm, podwójnie chromowane.'
])+p(links.pl);
pl+=section('Lift +60 mm do 5-drzwiowego Jimny','Zestaw TD-SJ-5 obejmuje elementy przedniego i tylnego zawieszenia. Sprężyny oraz amortyzatory tworzą konfigurację przewidzianą do podniesienia samochodu względem seryjnej wysokości.',[
 '<strong>Podniesienie zawieszenia: +60 mm.</strong>','Przednie sprężyny <strong>TDC1109</strong> i tylne <strong>TDC1005</strong>.','Dobór do samochodu z wyciągarką z przodu.','Zakres masy dodatkowego wyposażenia: <strong>0–300 kg</strong>.'
]);
pl+=section('Foam Cell — ograniczenie napowietrzania oleju','Mikrokomórkowy wkład piankowy wypełnia przestrzeń, którą w tradycyjnym amortyzatorze zajmuje gaz. Pomaga ograniczyć tworzenie pęcherzyków w oleju podczas intensywnej pracy.',[
 'Technologia <strong>Foam Cell</strong> stosowana w amortyzatorach zestawu.','Ograniczanie kawitacji i napowietrzania oleju.','Wsparcie stabilnej charakterystyki tłumienia przy długotrwałym obciążeniu.','Olej przystosowany do wysokich temperatur i różnych warunków pogodowych.'
]);
pl+=section('Dwururowa konstrukcja amortyzatorów','Rozwiązania konstrukcyjne obejmują układ zaworów, uszczelnienie i ogranicznik odbicia. Tłoczysko ma podwójnie chromowaną powierzchnię.',[
 '<strong>Konstrukcja dwururowa.</strong>','Tłoczysko o średnicy <strong>18 mm</strong>.','Wielostopniowe zawory czułe na prędkość pracy amortyzatora.','Uszczelnienie tłoczyska i uszczelka wielowargowa.','Hydrauliczny ogranicznik odbicia.','Dodatkowe spawy na mocowaniach i oczkach.'
]);
pl+=section('Wzmacniane wahacze i elementy uzupełniające','Ten wariant zawiera przednie wahacze TDCA-017 oraz drążki Panharda na obie osie. W kompletacji uwzględniono także przewody hamulcowe, tuleje i dystanse.',[
 '<strong>Wzmacniane wahacze przednie TDCA-017.</strong>','Drążki Panharda: <strong>TDPR-023 z przodu</strong> i <strong>TDPR-010 z tyłu</strong>.','Wydłużane przewody hamulcowe <strong>TDBH-402</strong>.','Tuleje wahaczy tylnych <strong>TDUK-089</strong> i dystans pompy ABS <strong>TDSP-016</strong>.','Dystans wału <strong>LSV5-1</strong> oraz dystans odboju tylnego <strong>TDSP-037</strong>.','Zestaw obniżający mocowanie belki poprzecznej ramy <strong>TDSP-018</strong>.'
]);
pl+=h('Dlaczego warto wybrać ten produkt?',2);
for(const [title,items] of [
 ['Elementy dla obu osi',['Zestaw obejmuje amortyzatory i sprężyny przednie oraz tylne.','Możesz zaplanować modernizację obu osi w ramach jednej konfiguracji.']],
 ['Foam Cell podczas intensywnej pracy',['Wkład mikropiankowy pomaga ograniczyć powstawanie pęcherzyków gazu w oleju.','Mniejsze napowietrzanie wspiera zachowanie skuteczności tłumienia.']],
 ['Wariant ze wzmacnianymi wahaczami',['W kompletacji znajdują się przednie wahacze <strong>TDCA-017</strong>.','Ich obecność pozwala odróżnić ten wariant od zestawów o innej kompletacji przedniego zawieszenia.']],
 ['Określone obciążenie wyposażeniem',['Dobór uwzględnia przednią wyciągarkę i dodatkowe wyposażenie <strong>0–300 kg</strong>.','Ułatwia porównanie zestawu z rzeczywistą konfiguracją samochodu.']],
 ['Akcesoria uwzględnione w kompletacji',['Lista obejmuje m.in. drążki Panharda, wydłużane przewody hamulcowe i zestaw obniżający belkę.','Możesz sprawdzić zakres elementów uzupełniających przed rozpoczęciem montażu.']]
])pl+=h(title)+ul(items);
pl+=h('Pełna specyfikacja techniczna',2)+ul([
 '<strong>Marka:</strong> Tough Dog.','<strong>Model zestawu:</strong> TD-SJ-5.','<strong>Rodzaj:</strong> zestaw zawieszenia z przednimi wzmacnianymi wahaczami.','<strong>Lift:</strong> +60 mm względem seryjnego zawieszenia.','<strong>Dodatkowe wyposażenie:</strong> 0–300 kg; konfiguracja z przednią wyciągarką.','<strong>Technologia amortyzatorów:</strong> Foam Cell.','<strong>Konstrukcja:</strong> dwururowa.','<strong>Tłoczysko:</strong> 18 mm, podwójnie chromowane.','<strong>Olej:</strong> odporny na wysokie temperatury i zmienne warunki pogodowe.','<strong>Zawory:</strong> wielostopniowe, czułe na prędkość.','<strong>Uszczelnienie:</strong> uszczelka tłoczyska i uszczelka wielowargowa.','<strong>Ogranicznik odbicia:</strong> hydrauliczny.','<strong>Mocowania:</strong> dodatkowe spawy na śrubach i oczkach.'
])+h('Kompatybilność')+ul(['<strong>Suzuki Jimny JB74 — wersja 5-drzwiowa.</strong>','Konfiguracja samochodu z przednią wyciągarką i wyposażeniem dodatkowym w podanym zakresie masy.'])+h('Zawartość zestawu')+ul(quantitiesPL)+p('Mnożniki odnoszą się do pozycji katalogowych. Przy sprężynach, wahaczach i zestawach akcesoriów nie należy utożsamiać zapisu „× 1” z jedną pojedynczą częścią, jeśli jednostka dostawy nie została określona.');
pl+=h('Najważniejsze cechy produktu — pytania i odpowiedzi',2)+qa([
 ['Jaki jest indeks zestawu?','Indeks zestawu Tough Dog to <strong>TD-SJ-5</strong>.'],
 ['Do jakiej wersji Jimny przeznaczony jest zestaw?','Zastosowanie obejmuje <strong>Suzuki Jimny JB74 w wersji 5-drzwiowej</strong>.'],
 ['O ile zestaw podnosi samochód?','Podany lift wynosi <strong>+60 mm względem seryjnego zawieszenia</strong>.'],
 ['Jaką technologię mają amortyzatory?','Zastosowano amortyzatory <strong>Foam Cell</strong> z mikrokomórkowym wkładem piankowym.'],
 ['Jakie wahacze znajdują się w zestawie?','W wykazie znajdują się <strong>wzmacniane przednie wahacze TDCA-017 × 1</strong>.'],
 ['Jakie sprężyny wymieniono w kompletacji?','Na przód podano <strong>TDC1109 × 1</strong>, a na tył <strong>TDC1005 × 1</strong>.'],
 ['Jaką średnicę ma tłoczysko amortyzatora?','Średnica tłoczyska wynosi <strong>18 mm</strong>; jego powierzchnia jest podwójnie chromowana.']
]);
pl+=h('Najczęściej zadawane pytania',2)+qa([
 ['Czy można przyjąć zgodność z Jimny 3-drzwiowym?','Nie należy rozszerzać zastosowania na podstawie samego oznaczenia JB74. Ten zestaw opisano dla wersji <strong>5-drzwiowej</strong>.'],
 ['Czy zakres 0–300 kg oznacza podniesienie dopuszczalnej masy pojazdu?','Nie. Jest to zakres dodatkowego wyposażenia przyjęty przy doborze elementów zestawu, a nie deklaracja zwiększenia dopuszczalnej masy całkowitej.'],
 ['Czy zestaw dobrano do samochodu z wyciągarką?','Tak, konfiguracja uwzględnia <strong>wyciągarkę przednią</strong>. Przy porównywaniu wariantów należy uwzględnić również masę pozostałego wyposażenia.'],
 ['Czy w zestawie są wydłużane przewody hamulcowe?','Tak, wykaz obejmuje pozycję <strong>TDBH-402 × 1</strong>. Nie określono długości przewodów, dlatego nie należy jej wywodzić z samej wartości liftu.'],
 ['Czy uwzględniono elementy dla obu drążków Panharda?','Tak. Lista zawiera przedni drążek <strong>TDPR-023</strong> i tylny <strong>TDPR-010</strong>, po jednej pozycji katalogowej każdego oznaczenia.'],
 ['Czy wszystkie ilości w kompletacji są potwierdzone?','Nie. Dla dystansu wału <strong>LSV5-1</strong> i dystansu odboju tylnego <strong>TDSP-037</strong> nie podano ilości. Nie należy samodzielnie dopisywać liczby sztuk.'],
 ['Czy opis zawiera momenty dokręcania i instrukcję montażu?','Nie podano momentów dokręcania ani szczegółowej procedury montażu. Należy korzystać z instrukcji właściwych dla danych komponentów i wersji pojazdu.'],
 ['Co sprawdzić przy porównaniu z innym zestawem +60 mm?','Porównaj indeks, wersję nadwozia, konfigurację obciążenia i numery elementów. W TD-SJ-5 wyróżnikiem kompletacji są m.in. przednie wahacze <strong>TDCA-017</strong>; identyczny lift nie oznacza identycznej zawartości.']
],false);
pl+=p('<strong>Do potwierdzenia:</strong> ilość dystansów LSV5-1 i TDSP-037 oraz jednostki dostawy pozycji oznaczonych × 1. Oznaczenie tylnego amortyzatora <strong>FC310014</strong> zachowano zgodnie z danymi źródłowymi; wymaga ono sprawdzenia przed finalnym doborem części.');
let en=p(['+60 mm lift','Foam Cell shocks','Heavy-duty TDCA-017 control arms','Front and rear Panhard rods','Extended brake lines','0–300 kg additional equipment'].map(s=>'✅ <strong>'+s+'</strong>').join(' | '))+p('⭐⭐⭐⭐⭐')+p(introEN)+ul([
 '<strong>Manufacturer:</strong> Tough Dog.','<strong>Kit reference:</strong> TD-SJ-5.','<strong>Vehicle:</strong> Suzuki Jimny JB74, 5-door version.','<strong>Lift:</strong> +60 mm relative to factory suspension.','<strong>Configuration:</strong> front-mounted winch and 0–300 kg of additional equipment.','<strong>Shock absorber piston rod:</strong> 18 mm, double chrome-plated.'
])+p(links.en);
en+=section('+60 mm lift for the 5-door Jimny','The TD-SJ-5 kit includes components for both the front and rear suspension. Its springs and shocks form a configuration specified to raise the vehicle relative to its factory suspension height.',[
 '<strong>Specified suspension lift: +60 mm.</strong>','Front <strong>TDC1109</strong> and rear <strong>TDC1005</strong> springs.','Configured for a vehicle with a front-mounted winch.','Additional equipment load range: <strong>0–300 kg</strong>.'
]);
en+=section('Foam Cell — reduced oil aeration','The microcellular foam insert occupies space normally filled by gas in a conventional shock absorber. It helps limit the formation of bubbles in the oil during intensive use.',[
 '<strong>Foam Cell</strong> technology in the kit’s shock absorbers.','Helps reduce cavitation and oil aeration.','Supports consistent damping under sustained load.','Oil suitable for high temperatures and varying weather conditions.'
]);
en+=section('Twin-tube shock absorber construction','The shock design includes a multi-stage valve system, seals and a rebound stop. The piston rod has a double chrome-plated surface.',[
 '<strong>Twin-tube construction.</strong>','Piston rod diameter: <strong>18 mm</strong>.','Multi-stage, velocity-sensitive valving.','Piston rod seal and multi-lip sealing system.','Hydraulic rebound stop.','Additional welds on mounting pins and eyelets.'
]);
en+=section('Heavy-duty control arms and supporting components','This version includes TDCA-017 front control arms and Panhard rods for both axles. Brake lines, bushings and spacers are also listed in the kit contents.',[
 '<strong>Heavy-duty front control arms TDCA-017.</strong>','Panhard rods: <strong>TDPR-023 front</strong> and <strong>TDPR-010 rear</strong>.','Extended brake line kit <strong>TDBH-402</strong>.','Rear control arm bushing kit <strong>TDUK-089</strong> and ABS pump spacer <strong>TDSP-016</strong>.','Driveshaft spacer <strong>LSV5-1</strong> and rear bump stop spacer <strong>TDSP-037</strong>.','Crossmember drop kit <strong>TDSP-018</strong>.'
]);
en+=h('Why choose this product?',2);
for(const [title,items] of [
 ['Components for both axles',['The kit lists front and rear shocks and springs.','It lets you plan suspension changes on both axles within one configuration.']],
 ['Foam Cell under sustained use',['The microcellular insert helps limit gas bubbles in the oil.','Reduced aeration supports consistent damping performance.']],
 ['A version with heavy-duty control arms',['Front <strong>TDCA-017</strong> control arms are included in the contents.','Their inclusion distinguishes this version from kits with different front suspension components.']],
 ['A defined equipment load',['The configuration accounts for a front winch and <strong>0–300 kg</strong> of additional equipment.','This helps you compare the kit with the vehicle’s actual accessory load.']],
 ['Supporting accessories listed together',['The contents include Panhard rods, extended brake lines and a crossmember drop kit.','You can check the scope of supporting components before installation.']]
])en+=h(title)+ul(items);
en+=h('Full technical specifications',2)+ul([
 '<strong>Brand:</strong> Tough Dog.','<strong>Kit model:</strong> TD-SJ-5.','<strong>Type:</strong> suspension kit with heavy-duty front control arms.','<strong>Lift:</strong> +60 mm relative to factory suspension.','<strong>Additional equipment:</strong> 0–300 kg; configuration with a front-mounted winch.','<strong>Shock technology:</strong> Foam Cell.','<strong>Construction:</strong> twin-tube.','<strong>Piston rod:</strong> 18 mm, double chrome-plated.','<strong>Oil:</strong> high-temperature, all-weather shock absorber oil.','<strong>Valving:</strong> multi-stage, velocity-sensitive.','<strong>Sealing:</strong> piston rod seal and multi-lip sealing system.','<strong>Rebound stop:</strong> hydraulic.','<strong>Mountings:</strong> additional welds on pins and eyelets.'
])+h('Compatibility')+ul(['<strong>Suzuki Jimny JB74 — 5-door version.</strong>','Vehicle configuration with a front-mounted winch and additional equipment within the stated load range.'])+h('Kit contents')+ul(quantitiesEN)+p('Multipliers refer to catalogue entries. For springs, control arms and accessory kits, “× 1” should not be assumed to mean one individual component if the supply unit has not been specified.');
en+=h('Key product facts — questions and answers',2)+qa([
 ['What is the kit reference?','The Tough Dog kit reference is <strong>TD-SJ-5</strong>.'],
 ['Which Jimny version is this kit for?','The stated application is the <strong>Suzuki Jimny JB74 5-door version</strong>.'],
 ['How much lift is specified?','The specified lift is <strong>+60 mm relative to factory suspension</strong>.'],
 ['Which shock absorber technology is used?','The shocks use <strong>Foam Cell</strong> technology with a microcellular foam insert.'],
 ['Which control arms are listed?','The kit lists <strong>heavy-duty front control arms TDCA-017 × 1</strong>.'],
 ['Which springs are included?','The contents specify <strong>TDC1109 × 1</strong> for the front and <strong>TDC1005 × 1</strong> for the rear.'],
 ['What is the piston rod diameter?','The piston rod measures <strong>18 mm</strong> in diameter and has a double chrome-plated surface.']
]);
en+=h('Frequently asked questions',2)+qa([
 ['Can fitment to the 3-door Jimny be assumed?','No. The JB74 designation alone is not enough to extend fitment. This kit is specified for the <strong>5-door version</strong>.'],
 ['Does 0–300 kg mean an increase in permitted vehicle mass?','No. It is the additional equipment load range used to select the kit components, not a declaration of increased permitted gross vehicle weight.'],
 ['Is this configuration intended for a vehicle with a winch?','Yes, it accounts for a <strong>front-mounted winch</strong>. The weight of the remaining fitted equipment also matters when comparing configurations.'],
 ['Are extended brake lines included?','Yes. The contents list <strong>TDBH-402 × 1</strong>. Line length is not specified and should not be inferred from the lift height.'],
 ['Are Panhard rods listed for both axles?','Yes. The list includes the front <strong>TDPR-023</strong> and rear <strong>TDPR-010</strong> rods, with one catalogue entry of each.'],
 ['Are all quantities confirmed?','No. Quantities are not stated for the <strong>LSV5-1</strong> driveshaft spacer and <strong>TDSP-037</strong> rear bump stop spacer. An individual part count should not be assumed.'],
 ['Does this description provide tightening torques and fitting instructions?','Tightening torques and a detailed installation procedure are not specified. Use the instructions applicable to the individual components and vehicle version.'],
 ['What should I compare against another +60 mm kit?','Compare the reference, body version, load configuration and component numbers. The <strong>TDCA-017</strong> front control arms are one identifying feature of TD-SJ-5; the same lift does not mean the same contents.']
],false);
en+=p('<strong>To be confirmed:</strong> quantities of LSV5-1 and TDSP-037, and supply units for entries marked × 1. Rear shock code <strong>FC310014</strong> has been retained as supplied and should be checked before final component selection.');
const shortPL=p('<strong>Tough Dog TD-SJ-5</strong> — zestaw zawieszenia +60 mm do Suzuki Jimny JB74 w wersji 5-drzwiowej. Amortyzatory Foam Cell, sprężyny przód i tył oraz wzmacniane wahacze przednie TDCA-017. Konfiguracja do samochodu z przednią wyciągarką i dodatkowym wyposażeniem 0–300 kg.')+p(links.pl);
const shortEN=p('<strong>Tough Dog TD-SJ-5</strong> — +60 mm suspension kit for the Suzuki Jimny JB74 5-door. Foam Cell shocks, front and rear springs and heavy-duty TDCA-017 front control arms. Configured for a front-mounted winch and 0–300 kg of additional equipment.')+p(links.en);
const generated={...x,opis_krotki_pl:shortPL,opis_pelny_pl:pl,opis_krotki_en:shortEN,opis_pelny_en:en,opis_status:'REVIEW',update_status:'DRY_RUN',shop_verified:'NIE',uwagi:'Do potwierdzenia: FC310014; ilości LSV5-1 i TDSP-037; jednostki pozycji × 1.'};
function save(name,rows){fs.writeFileSync(path.join(dir,name),stringify(rows,{header:true,delimiter:';',bom:true}));}
save('source-single.csv',[x]);save('TD-SJ-5-pl-en.csv',[generated]);
const checks=[];
for(const [l,full,short]of [['pl',pl,shortPL],['en',en,shortEN]]){
 fs.writeFileSync(path.join(dir,'TD-SJ-5-'+l+'.html'),full);
 const src={...x,nazwa_produktu:x['nazwa_'+l],opis_krotki:x['opis_krotki_'+l],opis_pelny:x['opis_pelny_'+l]};
 save('source-'+l+'.csv',[src]);save('generated-'+l+'.csv',[{...src,opis_krotki:short,opis_pelny:full}]);
 const doc=c.load(full),main=doc('h2').toArray(),faq=main.at(-1),geo=main.at(-2),words=doc('body>p').eq(2).text().trim().split(/\s+/).length;
 const validation={language:l,opening_words:words,features:doc('body>p').first().text().split('|').length,detail_sections:doc('h3').filter((i,e)=>doc(e).prevAll('h2').length===0).length,geo_questions:doc(geo).nextUntil('h2').filter('h3').length,faq_questions:doc(faq).nextUntil('h2').filter('h3').length,faq_without_emoji:doc(faq).nextUntil('h2').filter('h3').toArray().every(e=>!doc(e).text().includes('✅')),configurator:doc('a').length===1&&doc('a').attr('href')==='https://www.toughdog.com.au/Kit-Builder.aspx',one_star_block:(full.match(/⭐⭐⭐⭐⭐/g)||[]).length===1,no_unsupported_damping:!/(?:9-stop|9-stage|40 mm|60 mm.*obudow)/i.test(full),all_component_codes:['FC31001','FC310014','TDC1109','TDC1005','TDCA-017','TDPR-023','TDPR-010','TDBH-402','TDSP-016','TDUK-089','LSV5-1','TDSP-037','TDSP-018'].every(v=>full.includes(v))};
 if(words<40||words>70||validation.detail_sections!==4||validation.geo_questions!==7||validation.faq_questions!==8||Object.values(validation).includes(false))throw new Error(JSON.stringify(validation));
 checks.push(validation);
}
fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify(checks,null,2));
fs.writeFileSync(path.join(dir,'preview.html'),'<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TD-SJ-5 — próba PL i EN</title><style>body{font:16px/1.6 system-ui;max-width:980px;margin:32px auto;padding:16px;color:#172c3b}h2{border-top:1px solid #ccd;padding-top:24px}li{margin:6px 0}.btn{display:inline-block;background:#163b53;color:white;padding:8px 18px;border-radius:4px;text-decoration:none}summary{cursor:pointer;font-size:1.4rem;margin:20px 0}aside{background:#eef3f6;padding:14px}</style><aside>Próba TD-SJ-5 — bez zapisu do sklepu. PL / EN. Dane wymagające potwierdzenia pozostają oznaczone.</aside><details open><summary>Polski</summary>'+pl+'</details><details><summary>English</summary>'+en+'</details></html>');
fs.writeFileSync(path.join(__dirname,'trial-td-sj-5-latest.json'),JSON.stringify({op,dir},null,2));
console.log(JSON.stringify({op,dir,checks},null,2));
