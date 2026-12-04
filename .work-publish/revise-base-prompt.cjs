const fs=require('fs');
const target='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/opisy-produktow.md';
let text=fs.readFileSync(target,'utf8');
const fixed='<p>Dystanse ORE4x4 wykonane są z najwyższej jakości kutego aluminium 6061 T6, co zapewnia im wyjątkową wytrzymałość i odporność na obciążenia. Każdy element przechodzi rygorystyczne testy jakościowe, które gwarantują niezawodność nawet w najbardziej wymagających warunkach.</p><p>Nasze dystanse od lat znajdują zastosowanie w motor sporcie, gdzie są używane przez czołowe zespoły rajdowe na całym świecie. To najlepszy dowód na ich trwałość i precyzję wykonania.</p><p>Wybierając dystanse ORE4x4, otrzymujesz produkt klasy premium, zaprojektowany z myślą o bezpieczeństwie, trwałości i maksymalnej wydajności Twojego pojazdu.</p>';
const sections=`## 1. [opis] — stały tekst użytkownika

Wstawiaj zawsze wyłącznie poniższy tekst, identyczny dla każdego produktu, jako trzy akapity HTML. Nie parafrazuj, nie skracaj, nie dopisuj nazwy, SKU, nagłówka, listy, linków ani dodatkowych zdań. Zachowaj dokładną pisownię, w tym „motor sporcie”. To jawny wyjątek od zasad indywidualnego otwarcia i unikania ogólników, wynikający z polecenia użytkownika.

\`\`\`html
${fixed}
\`\`\`

Stały tekst jest treścią dostarczoną przez użytkownika, nie dowodem potwierdzającym materiał, testy ani wykorzystanie przez zespoły rajdowe. Nie przenoś tych twierdzeń automatycznie do specyfikacji i FAQ. Jeśli dane produktu przeczą tekstowi lub nie potwierdzają jego deklaracji, zachowaj tekst zgodnie z poleceniem i odnotuj rozbieżność w osobnym raporcie jako REVIEW. Nie przedstawiaj takiego produktu jako zweryfikowanego merytorycznie. Dotyczy to m.in. OREDK0-1, którego źródło wskazuje również stal.

## 2. [opis_dodatkowy_1] — pełna specyfikacja techniczna

Zacznij dokładnie od <h2>✅ Specyfikacja techniczna</h2>. Pod nim umieść listę HTML ul/li z pogrubionymi etykietami strong. Uwzględnij wszystkie dostępne, potwierdzone parametry oraz zawartość zestawu: producent, indeks, rodzaj produktu, grubość, rozstawy śrub, średnica otworu, materiał, kolor, gwint, kołnierz, mocowania i inne istotne dane, jeśli są podane. Nie dodawaj pustych etykiet i nie kopiuj wartości z przykładu do innych produktów.

Przykład układu dla OREDK0-1 (materiał pominięty ze względu na sprzeczność źródła):

\`\`\`html
<h2>✅ Specyfikacja techniczna</h2><ul><li><strong>Producent:</strong> ORE4x4.</li><li><strong>Indeks:</strong> OREDK0-1.</li><li><strong>Rodzaj:</strong> dystanse do kół.</li><li><strong>Grubość dystansu:</strong> 10 mm.</li><li><strong>Rozstawy śrub:</strong> 5x139,7 i 6x139,7 mm.</li><li><strong>Średnica otworu:</strong> 111 mm.</li><li><strong>Zawartość zestawu:</strong> 4 dystanse.</li></ul>
\`\`\`

Kolumna ilosc oznacza stan magazynowy, nie liczbę elementów zestawu. Nie wywodź kompletacji z liczby zdjęć. Wartości waga bez określonej jednostki nie przypisuj domniemanej jednostki. Nie zgaduj materiału na podstawie stałego tekstu pola opis.

## 3. [opis_dodatkowy_2] — pasujące modele aut w tabeli

Użyj tabeli HTML z dokładnie trzema kolumnami w kolejności: Marka, Model, Rocznik. Nagłówki umieść w thead/tr/th, a dane w tbody/tr/td. Jeden wiersz odpowiada jednemu potwierdzonemu zastosowaniu. Nie zastępuj tabeli listą ani tabelą Markdown.

Schemat (etykiety w nawiasach są miejscami na dane, nie tekstem do publikacji):

\`\`\`html
<table><thead><tr><th>Marka</th><th>Model</th><th>Rocznik</th></tr></thead><tbody><tr><td>[marka]</td><td>[model]</td><td>[rocznik]</td></tr></tbody></table>
\`\`\`

Wpisuj wyłącznie modele i roczniki wynikające z danych konkretnego produktu. Nie dopowiadaj lat produkcji z pamięci. Przy podanym modelu bez roczników wpisz w kolumnie Rocznik „Nie podano” i zachowaj zastrzeżenia zgodności. Sama marka lub rozstaw śrub nie potwierdza wszystkich modeli tej marki: nie twórz wiersza „wszystkie modele”. Jeśli źródło wymienia tylko markę, wskaż pod tabelą brak określenia modelu i rocznika. Gdy nie ma żadnego potwierdzonego modelu, pozostaw nagłówki tabeli i podaj zwięzłą informację o braku wskazania modeli; oznacz REVIEW w raporcie. Nie przedstawiaj niepełnej listy jako pełnej zgodności. Zastrzeżenia wersji i montażu zachowaj w tym polu lub w sekcji zastosowania.

Limit 1000 znaków obejmuje całą tabelę HTML i ewentualne zastrzeżenia. Usuwaj zbędne odstępy w HTML, lecz nie ucinaj listy zastosowań. Jeśli komplet danych nie mieści się w limicie, oznacz REVIEW i opisz problem w raporcie.

## 4. [opis_dodatkowy_3] — zastosowanie i kluczowe cechy

Zacznij dokładnie od <h2>Zastosowanie i kluczowe cechy</h2>. Krótko wyjaśnij przeznaczenie produktu i przedstaw czytelną listę najważniejszych cech z pogrubionymi etykietami. Połącz potwierdzone właściwości z praktycznymi korzyściami. Nie powtarzaj pełnej specyfikacji ani tabeli pojazdów.

Zachowaj warunki dopasowania i ograniczenia istotne przed zakupem. Nie rozszerzaj kompatybilności, nie wymyślaj procedur montażu, momentów dokręcania, koniecznych przeróbek ani zapewnień o montażu bez modyfikacji. Nie obiecuj poprawy bezpieczeństwa czy prowadzenia wyłącznie na podstawie grubości dystansu.

`;
const start=text.indexOf('## 1. [opis]'),end=text.indexOf('## 5. [opis_dodatkowy_4]');
if(start<0||end<0)throw Error('Missing sections');
text=text.slice(0,start)+sections+text.slice(end);
text=text.replace('Używaj prostego HTML: p, strong, ul, li, br oraz opcjonalnie h2.', 'Używaj prostego HTML: p, strong, ul, li, br, h2 oraz table, thead, tbody, tr, th, td dla tabeli zastosowań.');
text=text.replace('przycisków ani tabel.', 'przycisków. Tabela HTML jest wymagana w opis_dodatkowy_2.');
text=text.replace('4. Brak sprzeczności, dopisanych właściwości i nieuzasadnionych obietnic.', '4. Brak dopisanych właściwości; deklaracje stałego tekstu użytkownika weryfikuj osobno i raportuj jako REVIEW, jeśli brak ich potwierdzenia lub występuje sprzeczność. Sprawdź dokładną zgodność pola opis ze stałym tekstem, nagłówek specyfikacji w opis_dodatkowy_1, trzy kolumny tabeli w opis_dodatkowy_2 oraz nagłówek zastosowania w opis_dodatkowy_3.');
fs.writeFileSync(__dirname+'/opisy-produktow-v2.md',text);
if(fixed.length>1000)throw Error('Fixed text exceeds limit');
console.log(JSON.stringify({fixed_html_length:fixed.length,sections:[...text.matchAll(/^## [1-5]\. /gm)].length}));
