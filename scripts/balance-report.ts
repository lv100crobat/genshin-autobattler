// Informe de balance: npx vite-node scripts/balance-report.ts
import { botShop } from '../src/engine/bot';
import { canFight, isMadness, newGame, nextNode, resolveNode, runCombat } from '../src/engine/game';
import { nodeInfo } from '../src/engine/enemies';

const N = Number(process.argv[2] ?? 200);
const perNode: { wins: number; total: number; comp: number; dur: number }[] = Array.from({ length: 18 }, () => ({ wins: 0, total: 0, comp: 0, dur: 0 }));
let victories = 0; let hpSum = 0; let buffSum = 0;
const mad = { wins: 0, total: 0, comp: 0, dmg: 0 };
for (let i = 0; i < N; i++) {
  let s = newGame(5000 + i);
  for (let g = 0; g < 40; g++) {
    s = botShop(s);
    if (canFight(s)) break;
    const r = runCombat(s);
    const madNode = isMadness(s);
    const p = perNode[s.node];
    if (madNode) { mad.total++; mad.comp += r.completion; if (r.won) mad.wins++; }
    else { p.total++; p.comp += r.completion; p.dur += r.duration; if (r.won) p.wins++; }
    const hpBefore = s.hp;
    s = resolveNode(s, r);
    if (madNode) mad.dmg += hpBefore - s.hp;
    if (s.phase === 'gameover' || s.phase === 'victory') break;
    s = nextNode(s);
  }
  buffSum += s.enemyBuff;
  if (s.phase === 'victory') { victories++; hpSum += s.hp; }
}
console.log(`Partidas: ${N} · victorias: ${(victories / N * 100).toFixed(0)}% · vida media al ganar: ${(hpSum / Math.max(1, victories)).toFixed(0)}`);
console.log(`Aumento medio de enemigos por Líneas Ley al terminar: +${(buffSum / N * 100).toFixed(0)}%`);
console.log(`Nodos con Locura: gana ${(mad.wins / Math.max(1, mad.total) * 100).toFixed(0)}% · barra ${(mad.comp / Math.max(1, mad.total) * 100).toFixed(0)}% · daño medio ${(mad.dmg / Math.max(1, mad.total)).toFixed(0)} (n=${mad.total})`);
console.log('Nodos sin Locura:');
perNode.forEach((p, n) => p.total && console.log(`${nodeInfo(n).label} ${nodeInfo(n).type.padEnd(10)} gana ${(p.wins / p.total * 100).toFixed(0).padStart(3)}%  barra ${(p.comp / p.total * 100).toFixed(0).padStart(3)}%  dura ${(p.dur / p.total).toFixed(0)}s  (n=${p.total})`));
