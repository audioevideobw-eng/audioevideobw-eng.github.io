/* 11/12: fixos que se renovam sozinhos (bw-sync.js __bwFixosRenovar) — conta feita à mão. node docs/testes/teste_fixos_renovar.mjs */
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import {fileURLToPath} from 'url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = fs.readFileSync(path.join(raiz, 'assets/bw-sync.js'), 'utf8').split('/* 11/12: FIXOS QUE SE RENOVAM SOZINHOS')[1].replace(/^/, '/*');
const mem = {}, ls = {getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }};
const salvos = [];
const ctx = {window: {BWSync: {antesDeSalvar: (k, v, val) => salvos.push([k, v, Array.isArray(val)])}, dispatchEvent() {}}, document: {addEventListener() {}}, localStorage: ls, CustomEvent: function () {}, Date};
ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext('var BWSync = window.BWSync;' + src, ctx);
const R = ctx.window.__bwFixosRenovar; let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };
const set = (k, v) => { mem['bw_' + k + '_v1'] = JSON.stringify(v); }, get = k => JSON.parse(mem['bw_' + k + '_v1'] || '[]');
set('casa_fixos', [
  {id: 1, c0: 'Aluguel', c1: '1500', c2: 'mensal', c3: '10', c4: '2026-01', c5: 'Moradia'},   // antigo, dia já passou este mês
  {id: 2, c0: 'Internet', c1: '99,90', c2: 'mensal', c3: '20', c4: '2021-03'},                 // muito antigo, dia ainda vem
  {id: 3, c0: 'IPTU', c1: '800', c2: 'anual', c3: '5', c4: '2025-03'},                         // anual antigo
  {id: 4, c0: 'Curso', c1: '200', c2: 'mensal', c3: '31', c4: '2027-02'}]);                    // começa no futuro, dia 31 → 28
set('casa_contas', [{id: 'fixo_1_2026-11-10', c0: 'Aluguel (fixo)', c1: '1500', c2: '2026-11-10', c3: 'Sim'}, {id: 'x1', c0: 'Luz', c1: '180', c2: '2026-12-15', c3: 'Não'},
  {id: 'fixo_2_2026-12-20', c0: 'Internet (fixo)', c1: '89,90', c2: '2026-12-20', c3: 'Não'}]);
set('neg_fixos', [{id: 7, c0: 'Contador', c1: '350', c2: 'mensal', c3: '15', c4: '2026-06', c5: 'Saída'}, {id: 8, c0: 'Mensalista', c1: '1200', c2: 'mensal', c3: '5', c4: '2026-10', c5: 'Entrada', nat: 'p'}]);
set('neg_fluxo', [{id: 'fixo_8_2027-01-05', c0: '2027-01-05', c1: 'Entrada', c2: '1200', c3: 'Mensalista (fixo)'}]);
let r = R('2026-12-11'); const c = get('casa_contas'), ids = c.map(o => o.id);
const de = n => ids.filter(i => i.startsWith('fixo_' + n + '_')).sort();
ok(JSON.stringify(de(1)) === JSON.stringify(['fixo_1_2026-11-10', 'fixo_1_2027-01-10', 'fixo_1_2027-02-10', 'fixo_1_2027-03-10', 'fixo_1_2027-04-10', 'fixo_1_2027-05-10', 'fixo_1_2027-06-10']), 'aluguel: mantém o pago de novembro e cria janeiro a junho (dia 10 de dezembro já passou)');
ok(JSON.stringify(de(2)) === JSON.stringify(['fixo_2_2026-12-20', 'fixo_2_2027-01-20', 'fixo_2_2027-02-20', 'fixo_2_2027-03-20', 'fixo_2_2027-04-20', 'fixo_2_2027-05-20']), 'internet de 2021: dezembro (já existia) + 5 novos = 6 próximos');
ok(c.find(o => o.id === 'fixo_2_2026-12-20').c1 === '89,90', 'conta que já existia não é alterada');
ok(JSON.stringify(de(3)) === JSON.stringify(['fixo_3_2027-03-05']), 'IPTU anual de 2025: cria o próximo (05/03/2027)');
ok(JSON.stringify(de(4)) === JSON.stringify(['fixo_4_2027-02-28', 'fixo_4_2027-03-28', 'fixo_4_2027-04-28', 'fixo_4_2027-05-28', 'fixo_4_2027-06-28', 'fixo_4_2027-07-28']), 'fixo que começa no futuro, dia 31 vira 28');
ok(c.find(o => o.id === 'x1') && c.length === 3 + 6 + 5 + 1 + 6, 'conta comum intacta e total certo (' + c.length + ')');
ok(r.casa === 18, 'casa: 18 criadas (' + r.casa + ')');
const novo = c.find(o => o.id === 'fixo_1_2027-01-10'); ok(novo.c0 === 'Aluguel (fixo)' && novo.c1 === '1500' && novo.c2 === '2027-01-10' && novo.c3 === 'Não' && novo.c5 === 'Moradia', 'formato da conta igual ao da página');
const f = get('neg_fluxo'), fi = n => f.filter(o => o.id.startsWith('fixo_' + n + '_')).map(o => o.id).sort();
ok(JSON.stringify(fi(7)) === JSON.stringify(['fixo_7_2026-12-15', 'fixo_7_2027-01-15', 'fixo_7_2027-02-15', 'fixo_7_2027-03-15', 'fixo_7_2027-04-15', 'fixo_7_2027-05-15']), 'empresa: contador com os 6 próximos');
ok(fi(8).length === 6 && fi(8)[0] === 'fixo_8_2027-01-05' && f.every(o => !o.id.startsWith('fixo_8_') || o.nat === 'p'), 'empresa: recebimento de PRODUTO com 6 próximos, todos marcados (o antigo também)');
ok(f.find(o => o.id === 'fixo_7_2026-12-15').c1 === 'Saída' && f.find(o => o.id === 'fixo_8_2027-02-05').c1 === 'Entrada', 'entrada e saída certas');
ok(r.pj === 11, 'empresa: 11 criadas (' + r.pj + ')');
ok(salvos.every(s => s[1] === 1 && s[2]) && salvos.length === 2, 'gravou pelo antesDeSalvar (3 argumentos), uma vez por chave');
r = R('2026-12-11'); ok(r.casa === 0 && r.pj === 0 && salvos.length === 2, 'rodar de novo não cria nem grava nada');
r = R('2027-01-11'); ok(r.casa === 2 && de2(get('casa_contas'), 1).includes('fixo_1_2027-07-10') && r.pj === 2, 'um mês depois: nasce só o mês que falta de cada mensal (casa ' + r.casa + ', empresa ' + r.pj + ')');
function de2(l, n) { return l.map(o => o.id).filter(i => i.startsWith('fixo_' + n + '_')); }
mem['bw_casa_fixos_v1'] = 'lixo'; mem['bw_neg_fixos_v1'] = '[]'; r = R('2027-01-11'); ok(r.casa === 0 && r.pj === 0, 'dado estragado ou lista vazia não quebra');
console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo certo'); process.exit(falhas ? 1 : 0);
