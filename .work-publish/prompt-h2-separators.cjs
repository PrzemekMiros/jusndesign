const fs=require('fs');
const target='C:/xampp/htdocs/prestashop8/.agents/skills/opisy-produktow/references/prompt.md';
const original=fs.readFileSync(target,'utf8'),nl=original.includes('\r\n')?'\r\n':'\n';
const anchor='### ✅ Akapity i punktory';
if(!original.includes(anchor))throw new Error('Missing insertion point');
const rule=[
'### Linie oddzielające nagłówki h2 w długim opisie',
'',
'W polu opisu długiego (description), zarówno w PL, jak i EN, wstawiaj dokładnie jeden znacznik <hr> bezpośrednio przed każdym nagłówkiem <h2>, z wyjątkiem pierwszego <h2> w całym długim opisie. Przed pierwszym <h2> nie dodawaj <hr>. Licz nagłówki według ich kolejności w HTML, niezależnie od tytułów sekcji.',
'',
'Ta reguła nie dotyczy opisu krótkiego ani nagłówków <h3> i niższych poziomów. Nie powielaj istniejącego separatora.',
'',
'Przykładowy układ:',
'',
'```html',
'<h2>✅ Pierwszy nagłówek h2</h2>',
'<p>Treść sekcji.</p>',
'<hr>',
'<h2>✅ Drugi nagłówek h2</h2>',
'<p>Treść kolejnej sekcji.</p>',
'<hr>',
'<h2>✅ Trzeci nagłówek h2</h2>',
'```',
'',
].join(nl);
let updated=original.replace(anchor,rule+nl+anchor);
const check='Przed przedstawieniem gotowego opisu sprawdź:';
if(!updated.includes(check))throw new Error('Missing checklist');
updated=updated.replace(check,check+nl+nl+'-   Czy w długim opisie bezpośrednio przed każdym <h2> poza pierwszym jest dokładnie jeden <hr>, a przed pierwszym <h2> nie ma separatora?');
if(process.argv.includes('--apply')){fs.writeFileSync('.work-publish/prompt-before-h2-separators.md',original);fs.writeFileSync(target,updated);if(fs.readFileSync(target,'utf8')!==updated)throw new Error('Readback mismatch');}
else fs.writeFileSync('.work-publish/prompt-h2-separators.md',updated);
console.log(process.argv.includes('--apply')?'Updated and verified':'Prepared');
