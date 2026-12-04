const fs=require('fs');
const target='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/prompt.md';
const current=fs.readFileSync(target,'utf8');
const original=current.includes('0### C.')?fs.readFileSync('.work-publish/prompt-before-move-features.md','utf8'):current;
const nl=original.includes('\r\n')?'\r\n':'\n';
let s=original.replace(/\r\n/g,'\n');
const start=s.indexOf('# 2\\. Sekcja pierwsza – obowiązkowy blok otwierający');
const end=s.indexOf('### C. Krótki opis produktu',start);
if(start<0||end<0)throw new Error('Sections not found');
const replacement=`# 2\\. Podział na opis krótki i długi

Przygotuj dwa osobne pola HTML: opis krótki (description_short) i opis długi (description). Poniższe zasady obowiązują w obu językach: PL i EN.

### A. Opis krótki — cechy zawsze na końcu

Opis krótki zawiera zwięzłe przedstawienie produktu, a na samym końcu blok **5–8 najważniejszych cech**. Nie dodawaj nagłówka nad listą cech ani żadnego tekstu lub przycisku po niej.

Zachowaj przycisk konfiguratora w opisie krótkim, przed blokiem cech:

- PL: <a class="btn btn-default" href="https://www.toughdog.com.au/Kit-Builder.aspx" target="_blank" rel="noopener">Konfigurator</a>
- EN: <a class="btn btn-default" href="https://www.toughdog.com.au/Kit-Builder.aspx" target="_blank" rel="noopener noreferrer">Configurator</a>

**Format bloku cech w HTML:**

\`\`\`html
<p>✅ <strong>Cecha 1</strong> |<br>
✅ <strong>Cecha 2</strong> |<br>
✅ <strong>Cecha 3</strong> |<br>
✅ <strong>Cecha 4</strong> |<br>
✅ <strong>Cecha 5</strong> |<br>
✅ <strong>Cecha 6</strong></p>
\`\`\`

Zasady:

- Każdą cechę umieszczaj w osobnym widocznym wierszu, rozpoczynając od ✅.
- Pogrubiaj treść cechy za pomocą <strong>.
- Na końcu każdego wiersza oprócz ostatniego umieszczaj separator \`|\`, a następnie <br>.
- Sam znak nowej linii w kodzie HTML nie wystarczy — używaj <br>, aby podział był widoczny w sklepie.
- Stosuj krótkie, konkretne sformułowania oparte na danych produktu: parametrach, funkcjonalności, materiale i zawartości zestawu.
- Nie wymyślaj parametrów ani nie używaj ogólników marketingowych.
- Tego bloku nie umieszczaj ani nie powtarzaj w opisie długim.

### B. Początek opisu długiego — pięć gwiazdek

Opis długi rozpoczynaj bez nagłówka i bez listy cech z opisu krótkiego. Na początku umieść:

⭐⭐⭐⭐⭐

Gwiazdek używaj wyłącznie jako elementu wizualnego, bez sugerowania rzeczywistej oceny produktu.

`;
s=s.slice(0,start)+replacement+s.slice(end);
s=s.replace('### C. Krótki opis produktu','### C. Akapit wprowadzający w opisie długim');
s=s.replace('Nie powtarzaj mechanicznie wszystkich parametrów z pierwszego wiersza.','Nie powtarzaj mechanicznie wszystkich cech wymienionych na końcu opisu krótkiego.');
s=s.replace('**Cała pierwsza sekcja musi stanowić jeden spójny blok bez dodatkowych nagłówków.**','**Pierwsza sekcja opisu długiego obejmuje gwiazdki, akapit wprowadzający i skróconą specyfikację — bez dodatkowych nagłówków i bez bloku cech z opisu krótkiego.**');
s=s.replace('Każda oferta musi zawierać dokładnie następujący układ:\n\n**Sekcja 1 – Blok otwierający**\n\n-   Cechy produktu oddzielone `|`.','Każda oferta ma dwa osobne pola:\n\n**Opis krótki:** zwięzłe przedstawienie produktu, przycisk konfiguratora, a na końcu 5–8 cech — każda w osobnym wierszu HTML, z separatorem `|` przed <br>, poza ostatnim wierszem.\n\n**Opis długi:** pięć sekcji w następującej kolejności. Nie powtarzaj w nim bloku cech z opisu krótkiego.\n\n**Sekcja 1 – Blok otwierający opisu długiego**');
s=s.replace('-   Krótki opis produktu.','-   Akapit wprowadzający (2–3 zdania, 40–70 słów).');
s=s.replace('-   Czy pierwsza sekcja rozpoczyna się od ✅?','-   Czy blok 5–8 cech znajduje się na samym końcu opisu krótkiego, po przycisku konfiguratora?\n\n-   Czy każda cecha zaczyna się od ✅, jest pogrubiona i wyświetla się w osobnym wierszu dzięki <br>, z separatorem `|` po wszystkich cechach poza ostatnią?\n\n-   Czy opis długi nie zawiera powtórzonego bloku cech?');
s=s.replace('**Nie dodawaj wstępu przed gotowym opisem oferty. Rozpocznij bezpośrednio od pierwszej cechy z emoji ✅.**','**Nie dodawaj komentarzy przed gotowymi polami opisu. Opis krótki zakończ blokiem cech w osobnych wierszach; opis długi rozpocznij od gwiazdek, następnie podaj akapit wprowadzający i skróconą specyfikację.**');
if(s.includes('Na samej górze umieść')||s.includes('Rozpocznij bezpośrednio od pierwszej cechy')||s.includes('**Sekcja 1 – Blok otwierający**'))throw new Error('Obsolete instructions remain');
const updated=s.replace(/\n/g,nl);
fs.writeFileSync('.work-publish/prompt-before-move-features.md',original);
if(process.argv.includes('--apply')){fs.writeFileSync(target,updated);if(fs.readFileSync(target,'utf8')!==updated)throw new Error('Readback mismatch');}
else fs.writeFileSync('.work-publish/prompt-moved-features.md',updated);
console.log(process.argv.includes('--apply')?'Prompt updated and read back successfully':'Prepared prompt change');
