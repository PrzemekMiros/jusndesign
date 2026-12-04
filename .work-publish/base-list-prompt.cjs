const fs=require('fs');
const file='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/opisy-produktow.md';
let text=fs.readFileSync(file,'utf8');
const start=text.indexOf('## 3. [opis_dodatkowy_2]'),end=text.indexOf('## 4. [opis_dodatkowy_3]');
if(start<0||end<0)throw Error('Missing sections');
text=text.slice(0,start)+`## 3. [opis_dodatkowy_2] — pasujące modele aut w formie listy

Zacznij dokładnie od <h2>✅ Pasuje do:</h2>. Pod nagłówkiem umieść listę punktowaną HTML <ul>, a każde zastosowanie w osobnym <li>. Format punktu: Marka Model — rocznik lub zakres roczników. Nie używaj tabel HTML ani tabel Markdown. Zachowaj wszystkie modele, generacje, wersje, roczniki i ograniczenia (np. 4WD, tylko przód lub tylko tył).

Przykład formatu (wartości stosuj tylko do produktów, których źródło je potwierdza):

\`\`\`html
<h2>✅ Pasuje do:</h2><ul><li>Toyota 4Runner — 1995–2023</li><li>Toyota FJ Cruiser — 2007–2017</li><li>Toyota Hilux 4WD — 1984–2025</li></ul>
\`\`\`

Wpisuj wyłącznie modele i roczniki wynikające z danych konkretnego produktu. Nie dopowiadaj lat produkcji z pamięci. Przy podanym modelu bez roczników użyj zapisu „Marka Model — rocznik: nie podano” i zachowaj zastrzeżenia zgodności. Sama marka lub rozstaw śrub nie potwierdza wszystkich modeli tej marki: nie twórz punktu „wszystkie modele”. Jeśli źródło wymienia tylko markę, wskaż pod listą brak określenia modelu i rocznika. Gdy nie ma żadnego potwierdzonego modelu, pod nagłówkiem podaj zwięzłą informację o braku wskazania modeli i oznacz REVIEW w raporcie; nie twórz pustej listy ani fikcyjnych pozycji. Nie przedstawiaj niepełnej listy jako pełnej zgodności. Zastrzeżenia wersji i montażu zachowaj w tym polu lub w sekcji zastosowania.

Limit 1000 znaków obejmuje nagłówek, całą listę HTML i ewentualne zastrzeżenia. Usuwaj zbędne odstępy w HTML, lecz nie ucinaj listy zastosowań. Zgodnie z wcześniejszą zgodą użytkownika dla DKQ-01-30, DKQ-01-40 i DKQ-01-50 zachowaj pełną listę 51 zastosowań, nawet jeśli przekroczy 1000 znaków w tym polu; pozostałe pola tych produktów nadal mają limit 1000 znaków. Inne przekroczenia oznacz REVIEW i opisz w raporcie.

`+text.slice(end);
text=text.replace('ani tabeli pojazdów','ani listy pojazdów').replace('p, strong, ul, li, br, h2 oraz table, thead, tbody, tr, th, td dla tabeli zastosowań.','p, strong, ul, li, br, h2.').replace('Tabela HTML jest wymagana w opis_dodatkowy_2.','Lista punktowana HTML ul/li jest wymagana w opis_dodatkowy_2, jeśli źródło wskazuje modele pojazdów. Nie stosuj tabel.').replace('trzy kolumny tabeli w opis_dodatkowy_2','listę ul/li w formacie Marka Model — rocznik w opis_dodatkowy_2').replace('1. Obecność wszystkich pięciu pól, ich niepustość i długość każdego pola <= 1000.','1. Obecność wszystkich pięciu pól, ich niepustość i długość każdego pola <= 1000, z wyraźnie opisanym wyjątkiem dla pełnych list zastosowań trzech produktów DKQ wskazanych w sekcji 3.');
fs.writeFileSync(__dirname+'/base-list-prompt.md',text);
if(text.includes('<table>')||text.includes('trzy kolumny tabeli')||!text.includes('<li>Toyota 4Runner'))throw Error('Validation');
console.log('Prompt prepared and checked');
