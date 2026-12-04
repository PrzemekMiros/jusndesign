const fs=require('fs');
const p='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/prompt.md';
const original=fs.readFileSync(p,'utf8');let s=original;const nl=s.includes('\r\n')?'\r\n':'\n';
s=s.replace('**Ważne:** Sekcja FAQ powinna rozwijać kwestie praktyczne i zakupowe, a nie być kopią sekcji GEO.','**Ważne:** Sekcja FAQ powinna odpowiadać na praktyczne pytania zakupowe i montażowe. Nie powtarzaj w niej podstawowych danych, takich jak indeks, lift czy średnica tłoczyska, wyłącznie w celu ponownego przedstawienia specyfikacji.');
s=s.replace('# 10\\. Zasady GEO','# 10\\. Czytelność danych dla systemów AI');
s=s.replace('Opis powinien umożliwiać systemom AI szybkie ustalenie:', 'Informacje dla systemów AI przedstawiaj w zwykłym opisie i specyfikacji. Nie twórz osobnej sekcji GEO ani bloku „Najważniejsze cechy produktu — pytania i odpowiedzi”. Jedyną sekcją pytań i odpowiedzi ma być końcowe FAQ.'+nl+nl+'Opis powinien umożliwiać systemom AI szybkie ustalenie:');
s=s.replace(/\*\*Sekcja 5 – Najważniejsze cechy produktu \(GEO\)\*\*[\s\S]*?\*\*Sekcja 6 – FAQ\*\*/, '**Sekcja 5 – FAQ**');
s=s.replace('-   Czy sekcja GEO zawiera 6–8 pytań?', '-   Czy pominięto osobny blok GEO i powtórzenie specyfikacji w formie pytań i odpowiedzi?');
s=s.replace('Czy zachowano wszystkie 6 sekcji w odpowiedniej kolejności?', 'Czy zachowano wszystkie 5 sekcji w odpowiedniej kolejności?');
if(s===original||s.includes('**Sekcja 6 – FAQ**')||s.includes('Czy sekcja GEO zawiera'))throw new Error('Replacement failed');
if(process.argv.includes('--apply')){fs.writeFileSync(p,s);if(fs.readFileSync(p,'utf8')!==s)throw new Error('Readback failed');}
else{fs.writeFileSync('.work-publish/prompt-before-remove-geo.md',original);fs.writeFileSync('.work-publish/prompt-without-geo.md',s);}
console.log(process.argv.includes('--apply')?'Prompt updated and verified':'Prompt update prepared');
