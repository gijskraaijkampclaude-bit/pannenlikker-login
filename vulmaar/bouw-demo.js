// Zet een versie zonder server in demo/: npm install && npm run demo
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
rmSync('demo', { recursive: true, force: true }); mkdirSync('demo');
cpSync('public', 'demo', { recursive: true }); cpSync('kern', 'demo/kern', { recursive: true }); cpSync('demo.js', 'demo/demo.js');
cpSync('node_modules/sql.js/dist/sql-asm.js', 'demo/sql-asm.js');
const meta = '<meta name="claude:search" content="Klikbare demo van een zakelijke webshop voor kerstpakketten. De werkgever vraagt een offerte aan en geeft akkoord, medewerkers besteden hun budget aan producten naar keuze, het magazijn koopt in, pakt in en factureert. Ingevulde gegevens blijven in de eigen browser. Homepage voor werkgevers en een eigen ingang voor medewerkers. Getekende winterstraat met sneeuw, grachtenhuizen, donkerblauw, koraal en echte foto\'s. Ook wel: keuzepakket, cadeauplatform.">';
writeFileSync('demo/index.html', readFileSync('public/index.html', 'utf8').replace('</title>', `</title>\n${meta}`)
  .replace('<script type="module" src="js/app.js">', '<script src="sql-asm.js"></script>\n<script type="module" src="demo.js"></script>\n<script type="module" src="js/app.js">'));
