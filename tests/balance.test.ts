import { describe, expect, it } from 'vitest';
import { playBotGame } from '../src/engine/bot';
import { newGame } from '../src/engine/game';

/**
 * Simula muchas partidas con un jugador automático promedio.
 * Sirve de alarma: si un cambio de números vuelve el juego trivial o imposible, falla.
 */
describe('balance (jugador automático)', () => {
  it('un jugador promedio pasa el Plano 1 casi siempre y no gana siempre', () => {
    const N = 120;
    const runs = Array.from({ length: N }, (_, i) => playBotGame(newGame(1000 + i)));
    const pastPlane1 = runs.filter((r) => r.reachedNode >= 6).length / N;
    const wins = runs.filter((r) => r.victory).length / N;
    console.log(`Plano 1 superado: ${(pastPlane1 * 100).toFixed(0)}% · victorias: ${(wins * 100).toFixed(0)}%`);
    expect(pastPlane1).toBeGreaterThan(0.6);
    // Con Locura (+175%) el jugador automático casi nunca gana; por eso no hay mínimo de victorias.
    expect(wins).toBeLessThan(0.8);
  });
});
