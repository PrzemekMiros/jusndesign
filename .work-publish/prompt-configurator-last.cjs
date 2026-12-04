const fs=require('fs');
const target='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/prompt.md';
const original=fs.readFileSync(target,'utf8');let s=original;
const changes=[
['### A. Opis krótki — cechy zawsze na końcu','### A. Opis krótki — tekst, cechy, przycisk konfiguratora'],
['Opis krótki zawiera zwięzłe przedstawienie produktu, a na samym końcu blok **5–8 najważniejszych cech**. Nie dodawaj nagłówka nad listą cech ani żadnego tekstu lub przycisku po niej.','Opis krótki zawiera kolejno: zwięzłe przedstawienie produktu, blok **5–8 najważniejszych cech**, a na samym dole przycisk **Konfigurator** (PL) lub **Configurator** (EN). Nie dodawaj nagłówka nad listą cech. Przycisk jest ostatnim elementem opisu krótkiego — nie umieszczaj po nim tekstu, cech ani innych elementów.'],
['Zachowaj przycisk konfiguratora w opisie krótkim, przed blokiem cech:','Zachowaj przycisk konfiguratora w osobnym akapicie na samym końcu opisu krótkiego, po całym bloku cech:'],
['Nie powtarzaj mechanicznie wszystkich cech wymienionych na końcu opisu krótkiego.','Nie powtarzaj mechanicznie wszystkich cech wymienionych w opisie krótkim.'],
['**Opis krótki:** zwięzłe przedstawienie produktu, przycisk konfiguratora, a na końcu 5–8 cech — każda w osobnym wierszu HTML, z separatorem `|` przed <br>, poza ostatnim wierszem.','**Opis krótki:** zwięzłe przedstawienie produktu, następnie 5–8 cech — każda w osobnym wierszu HTML, z separatorem `|` przed <br>, poza ostatnim wierszem — a na samym końcu, w osobnym akapicie, przycisk Konfigurator/Configurator.'],
['-   Czy blok 5–8 cech znajduje się na samym końcu opisu krótkiego, po przycisku konfiguratora?','-   Czy opis krótki ma kolejność: tekst, blok 5–8 cech, przycisk konfiguratora jako ostatni element?'],
['Opis krótki zakończ blokiem cech w osobnych wierszach; opis długi rozpocznij','Opis krótki zakończ przyciskiem konfiguratora umieszczonym po bloku cech w osobnych wierszach; opis długi rozpocznij']
];
for(const [a,b]of changes){if(!s.includes(a))throw new Error('Expected instruction missing: '+a);s=s.replace(a,b);}
if(s.includes('cechy zawsze na końcu')||s.includes('przed blokiem cech')||s.includes('po przycisku konfiguratora'))throw new Error('Conflicting ordering remains');
if(process.argv.includes('--apply')){fs.writeFileSync('.work-publish/prompt-before-configurator-last.md',original);fs.writeFileSync(target,s);if(fs.readFileSync(target,'utf8')!==s)throw new Error('Readback mismatch');}
else fs.writeFileSync('.work-publish/prompt-configurator-last.md',s);
console.log(process.argv.includes('--apply')?'Updated and verified':'Prepared');
