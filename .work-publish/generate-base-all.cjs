const fs=require('fs'),path=require('path'),c=require('C:/xampp/htdocs/prestashop8/node_modules/cheerio');
const {stringify}=require('C:/xampp/htdocs/prestashop8/node_modules/csv-stringify/dist/cjs/sync.cjs');
const rows=JSON.parse(fs.readFileSync(__dirname+'/base-all-source.json')),evidence=JSON.parse(fs.readFileSync(__dirname+'/base-extracted.json'));
const prompt=fs.readFileSync('C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/opisy-produktow.md','utf8');
const fixed=prompt.match(/```html\r?\n([\s\S]*?)\r?\n```/)[1];
const dir=path.join(__dirname,'base-all-drafts');fs.mkdirSync(dir,{recursive:true});
const clean=s=>s.replace(/\s+/g,' ').trim(),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),norm=s=>s.replace(/,/g,'.').replace(/\s/g,'');
const li=(k,v)=>'<li><strong>'+esc(k)+':</strong> '+esc(v)+'</li>';
const h=t=>'<h2>✅ '+t+'</h2>',p=t=>'<p>'+t+'</p>',qa=(q,a)=>p('<strong>'+q+'</strong><br>'+a);
const brands=['Land Rover','Alfa Romeo','Mercedes-Benz','Bombardier','Daihatsu','Daihadsu','Mitsubishi','Volkswagen','Chevrolet','Mercedes','Chrysler','Hyundai','Infiniti','Kawasaki','CFMOTO','Can-Am','Lincoln','Suzuki','Toyota','Nissan','Lexus','Dodge','Jeep','Isuzu','Mazda','Honda','Subaru','Yamaha','Skoda','Škoda','Volvo','Ford','Audi','Seat','SEAT','BMW','RAM','UAZ','GAZ'];
brands.push('Fiat','Jaguar','Kia','VW');
function splitName(name,year='Nie podano'){const brand=brands.find(b=>name.toLowerCase().startsWith(b.toLowerCase()+' '));if(brand)return [name.slice(0,brand.length),name.slice(brand.length).trim(),year];if(/^Range Rover/.test(name))return ['Land Rover',name,year];if(/^(Land Cruiser|Sequoia|Tundra)/.test(name))return ['Toyota',name,year];if(/^Touran/.test(name))return ['VW',name,year];return ['Nie podano',name,year];}
function vehicles(r,e,d){
 if(e.tables.length)return e.tables.filter(x=>!['marka','model'].includes(x[0].toLowerCase())).map(x=>x.length>=3?x.slice(0,3):splitName(x[0],x[1]||'Nie podano')).map(x=>x.map(v=>clean(v).replace(/\s*[–-]\s*/g,'–'))).map(x=>[x[0],x[1],(!x[2]||x[2]==='–')?'Nie podano':x[2]]);
 if(r.produkt_sku==='OREDK0-1')return ['Suzuki Jimny','Suzuki Vitara','Suzuki Samurai','Suzuki Grand Vitara','Daihatsu Rocky'].map(n=>splitName(n));
 if(r.produkt_sku==='OREDK0-5')return [];
 if(/OREDK2\.1-/.test(r.produkt_sku))return ['Daihadsu Rocky','Daihadsu Feroza'].map(n=>splitName(n));
 if(/OREDK2-8/.test(r.produkt_sku))return [splitName('Isuzu D-Max I II III')];
 if(/JB74$/.test(r.produkt_sku))return [splitName('Suzuki Jimny')];
 let candidates=[];d('h2,h3').each((i,el)=>{if(/Kompatybilność|Pasuje do/i.test(d(el).text())){let n=d(el).next();while(n.length&&!n.is('h2,h3')){n.find('li').add(n.filter('li')).each((j,l)=>{if(!d(l).find('li').length)candidates.push(clean(d(l).text()));});n=n.next();}}});
 // Some compatibility sections use brand subheadings, so collect concise model list items too.
 d('li').each((i,el)=>{const t=clean(d(el).text());if(t.length<90&&brands.some(b=>t.startsWith(b+' '))&&!/[?]/.test(t))candidates.push(t);});
 candidates=[...new Set(candidates)].filter(t=>brands.some(b=>t.startsWith(b+' '))&&t.length<100);
 return candidates.map(t=>{const m=t.match(/(?:[:–-]\s*|\()((?:od )?\d{4}(?:\s*[–-]\s*\d{4})?)\)?$/);return splitName(m?t.slice(0,m.index).trim():t,m?m[1].replace(/\s*[–-]\s*/g,'–'):'Nie podano');});
}
const output=[],report=[],facts=[];
for(let index=0;index<rows.length;index++){
 const r=rows[index],e=evidence[index],sku=r.produkt_sku;
 const html=['opis','opis_dodatkowy_1','opis_dodatkowy_2','opis_dodatkowy_3','opis_dodatkowy_4'].map(k=>r[k]).join('\n'),d=c.load(html),t=e.text,name=r.produkt_nazwa,notes=[];
 const get=(re,s=t)=>s.match(re)?.[1];
 const thickness=get(/gr\.?\s*(\d+(?:[.,]\d+)?)\s*mm/i,name)||get(/Grubość[^:]{0,40}:\s*(\d+(?:[.,]\d+)?)/);
 const pcd=[...new Set((name.match(/\b[4568]\s*[x×]\s*\d+(?:[.,]\d+)?/g)||[]).map(norm))];
 const cb=get(/CB\s*(\d+(?:[.,]\d+)?)/i,name)||get(/otwór\s*(\d+(?:[.,]\d+)?)/i,name)||get(/(?:Średnica otworu[^:]{0,40}|Otwór centrujący[^:]{0,20}):\s*(\d+(?:[.,]\d+)?)/i);
 const threads=[...new Set((t.match(/\bM\d+\s*[x×]\s*\d+(?:[.,]\d+)?|1\/2[-–]20/g)||[]).map(norm))];
 const qtySet=[...new Set([e.nameQty,...e.qty].filter(Boolean))];
 let qty=qtySet.length===1?qtySet[0]:null;
 if(qtySet.length>1)notes.push('Sprzeczna liczba dystansów: nazwa '+e.nameQty+', opis '+e.qty.join('/'));
 if(!qtySet.length){const match=t.match(/(\d+)\s*szt\.?\s*(?:dystans|\()/i);if(match)qty=match[1];else notes.push('Brak potwierdzonej liczby dystansów w zestawie');}
 const boltCount=get(/\+\s*(\d+)\s*śrub/i)||get(/(?:zawiera|komplet[^.]{0,40})[^.]{0,20}?(\d+)\s*śrub mocujących/i);
 const boltLength=get(/Długość gwintu:\s*(\d+)\s*mm/i);
 const boltType=get(/Rodzaj śrub:\s*(stożkowe|sferyczne)/i);
 const maxHub=get(/Maksymalna (?:długość|wysokość)[^:.]{0,90}:?\s*(\d+)\s*mm/i);
 const bare=/bez (?:kołnierza|centr)/i.test(name)||/bez (?:kołnierza|pierścienia) centrującego/i.test(t.slice(0,1500));
 const collar=!bare&&/z kołnierzem|w kołnierz|w pierścień|i pierścieniem|z pierścieniem|Kołnierz centrujący: tak/i.test(t);
 const material=sku==='OREDK0-1'?null:sku==='OREDK0-5'?'aluminium':/6061/.test(t)?'aluminium 6061 T6'+(/anodowan|anodowanie/i.test(t)?', anodowane':''):null;
 if(sku==='OREDK0-1')notes.push('Stal w nazwie i pierwotnym opisie jest sprzeczna ze stałym tekstem o aluminium 6061 T6.');
 if(threads.length>1)notes.push('Różne gwinty w źródle: '+threads.join(', '));
 const entries=[['Producent',r.producent_nazwa],['Indeks',sku],['Grubość',thickness?thickness+' mm':null],['Rozstaw śrub',pcd.length?pcd.join(' i ')+' mm':null],['Otwór centrujący',cb?cb+' mm':null],['Materiał',material],['Centrowanie',bare?'bez kołnierza':collar?'kołnierz centrujący':null],['Gwint',threads.length===1?threads[0]:null],['Śruby',boltType],['Długość gwintu śrub',boltLength?boltLength+' mm':null],['Maks. wysokość kołnierza piasty',maxHub?maxHub+' mm':null],['Klasa szpilek',/klasy 12\.9/i.test(t)?'12.9':null],['Zawartość zestawu',qty?qty+' dystanse'+(boltCount?' + '+boltCount+' śrub mocujących':''):qtySet.length>1?'do potwierdzenia: nazwa '+e.nameQty+' szt., opis '+e.qty.join('/')+' szt.':null]];
 if(!boltCount&&/utwardzan[ae]\s+(?:stalowe szpilki|szpilki stalowe)|Materiał szpilek: (?:utwardzana stal|stal utwardzana)/i.test(t))entries.splice(entries.length-1,0,['Szpilki','utwardzana stal']);
 let spec=h('Specyfikacja techniczna')+'<ul>'+entries.filter(x=>x[1]).map(x=>li(...x)).join('')+'</ul>';
 let cars=vehicles(r,e,d);cars=[...new Map(cars.map(x=>[JSON.stringify(x),x])).values()];
 const table=cs=>h('Pasuje do:')+'<table><thead><tr><th>Marka</th><th>Model</th><th>Rocznik</th></tr></thead><tbody>'+cs.map(x=>'<tr>'+x.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 let fit=table(cars);if(!cars.length){fit+=p('W danych produktu nie wskazano konkretnych modeli ani roczników. Dopasowanie wymaga potwierdzenia.');notes.push('Brak listy modeli i roczników');}
 if(cars.some(x=>x[1]==='GX J120'&&x[2]==='2009–2013'))notes.push('Źródłowe oznaczenie Lexus GX J120 2009–2013 wymaga potwierdzenia.');
 const features=[li('Zastosowanie',thickness?'odsunięcie koła od piasty o '+thickness+' mm.':'zmiana osadzenia kół względem piast.')];
 if(collar)features.push(li('Centrowanie','kołnierz pomaga osadzić zgodną wymiarowo felgę.'));if(bare)features.push(li('Konstrukcja','bez kołnierza centrującego; sprawdź sposób centrowania koła.'));
 if(/wykwalifikowan|specjalist/i.test(t))features.push(li('Montaż','powierz wykwalifikowanemu specjaliście. Sprawdź zgodność mocowania i pełne przyleganie dystansu oraz felgi.'));
 if(/dynamometrycz/i.test(t))features.push(li('Dokręcanie','użyj klucza dynamometrycznego'+(/pneumatycz|udarow/.test(t)?', bez narzędzi pneumatycznych.':'.')));
 if(/korozj|oczyść/i.test(t))features.push(li('Powierzchnie styku','przed montażem oczyść piastę i tarczę hamulcową z korozji i zabrudzeń.'));
 if(/szpilki.*(?:tył|tyln)|szpilek.*felg/i.test(t))features.push(li('Przyleganie','wystające szpilki nie mogą opierać się o tył felgi. Sprawdź ich długość i wnęki w feldze.'));
 let use=h('Zastosowanie i kluczowe cechy')+'<ul>'+features.join('')+'</ul>';
 let faq=h('Najczęściej zadawane pytania');
 faq+=qa('Ile dystansów obejmuje oferta?',qty?'Zestaw zawiera '+qty+' dystanse'+(boltCount?' oraz '+boltCount+' śrub mocujących':'')+'.':qtySet.length>1?'Liczba wymaga potwierdzenia: nazwa podaje '+e.nameQty+' szt., a opis '+e.qty.join('/')+' szt.':'Źródło nie określa liczby dystansów w komplecie. Należy ją potwierdzić przed zakupem.');
 if(/ręczn.{0,30}sprzęg/i.test(t)){faq+=qa('Czy pasują do Jimny z ręcznymi sprzęgłami piast?','Kołnierz może kolidować z przednią piastą. Źródło zaleca wariant bez kołnierza na przód i z kołnierzem na tył; sprawdź konfigurację przed montażem.');}
 else if(maxHub){faq+=qa('Jak sprawdzić wysokość kołnierza piasty?','Źródło dopuszcza maksymalnie '+maxHub+' mm. Wyższy kołnierz może uniemożliwić montaż. Sprawdź też długość śrub i pełne przyleganie elementów.');}
 else faq+=qa('Czy sama nazwa modelu potwierdza dopasowanie?','Nie. Porównaj wersję i rocznik pojazdu, rozstaw śrub'+(cb?', otwór '+cb+' mm':'')+(threads.length===1?' oraz gwint '+threads[0]:'')+'. Zweryfikuj zgodność piasty i felgi.');
 if(/50\s*[–-]\s*100\s*km/.test(t))faq+=qa('Czy trzeba sprawdzić mocowania po montażu?','Źródło zaleca ponowną kontrolę dokręcenia po 50–100 km.');
 else if(cars.some(x=>x[1]==='GX J120'&&x[2]==='2009–2013'))faq+=qa('Czy tabela wymaga dodatkowej weryfikacji?','Oznaczenie Lexus GX J120 dla lat 2009–2013 odtworzono ze źródła i wymaga potwierdzenia przed zakupem.');
 if(sku==='OREDK0-1')use+=p('Dla rozstawu 5x139,7 mm źródło wymienia też UAZ i GAZ, a dla 6x139,7 mm marki Toyota, Nissan i Mitsubishi, bez określenia modeli i roczników.');
 const fields={opis:fixed,opis_dodatkowy_1:spec,opis_dodatkowy_2:fit,opis_dodatkowy_3:use,opis_dodatkowy_4:faq};
 const lengths=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.length]));
 output.push({...r,...fields});report.push({produkt_id:r.produkt_id,sku,lengths,notes,oversize:Object.entries(lengths).filter(([k,n])=>n>1000).map(([k,n])=>k+':'+n)});facts.push({sku,thickness,pcd,cb,threads,qty,boltCount,boltLength,boltType,maxHub,bare,collar,cars,entries});
}
fs.writeFileSync(dir+'/draft.csv',stringify(output,{header:true,delimiter:';',bom:true}));fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));fs.writeFileSync(dir+'/facts.json',JSON.stringify(facts,null,2));
console.log(JSON.stringify({products:output.length,oversize:report.filter(r=>r.oversize.length).map(r=>({sku:r.sku,fields:r.oversize})),notes:report.filter(r=>r.notes.length).map(r=>({sku:r.sku,notes:r.notes}))},null,2));
