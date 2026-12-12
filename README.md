# Genshin Autobattler

Autobattler de navegador inspirado en Genshin Impact: armas tu equipo en una tienda, activas lazos entre personajes y superas 3 Planos de combates automáticos con elementos y reacciones.

> **Proyecto de fans no oficial y sin fines de lucro.** Genshin Impact, sus personajes y nombres son propiedad de HoYoverse (COGNOSPHERE PTE. LTD.). Este proyecto no está afiliado ni respaldado por HoYoverse. Si agregas imágenes del juego, revisa antes la guía de contenido de fans de HoYoverse en HoYoLAB.

## Estado: versión mínima

- 3 Planos × 6 nodos (Recompensa, Combate, Élite y Jefe) con el mapa del documento de diseño. En los Planos 2 y 3, 2 nodos al azar por Plano tienen Locura (+175% de vida y ataque).
- 21 personajes de Mondstadt, Liyue y Fontaine.
- Tienda, economía (interés, rachas, venta), experiencia y niveles (4 / 12 / 40 / 52 / 72 XP), Tiers (×1,7 / ×2,8; 3 copias por Tier, 9 para Tier 3).
- Campo On-Field / Off-Field: los On-Field atacan y, si caen, reviven con 70% de vida a cambio de 15 s de combate; los Off-Field no atacan ni reciben daño. Cada personaje usa sus habilidades solo en su zona.
- Habilidades, definitivas y pasivas propias de cada personaje (`src/engine/kits.ts`).
- Lazos: Mondstadt, Liyue, Fontaine, Caballeros de Favonius, Hexerei, Adeptus, Mellizos Mágicos, Errante, Caballero de Boreas e Iudex.
- Combate automático con 11 reacciones elementales.
- La partida se guarda en el navegador.

**Pendiente para próximas versiones:** resto de regiones y personajes, misiones del Gremio, pociones de Sucrose, Arlecchino, Furina por racha, grados de Sumeru, habilidades Hexerei y bonos lunares.

## Cómo jugar en tu computadora

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal (normalmente http://localhost:5173/genshin-autobattler/).

## Publicar en GitHub Pages

1. En el repositorio, ve a **Settings → Pages** y en **Source** elige **GitHub Actions**.
2. Cada vez que subas cambios a la rama `main`, el flujo `.github/workflows/deploy.yml` corre las pruebas, construye el juego y lo publica.
3. La página queda en `https://<tu-usuario>.github.io/genshin-autobattler/`.

## Imágenes

Pon una imagen por personaje en `public/assets/personajes/`, con el nombre que indica [`LEEME.md`](public/assets/personajes/LEEME.md) de esa carpeta (por ejemplo `amber.png`). Si falta alguna, el juego muestra una tarjeta provisional con el color del elemento.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `src/data/characters.json` | Personajes: rareza, región, elemento, rol y lazos |
| `src/engine/config.ts` | **Todos los números de balance** (economía, XP, tienda, Tiers, estadísticas, tiempos, daño) |
| `src/engine/bonds.ts` | Lazos y sus valores |
| `src/engine/enemies.ts` | Enemigos y qué aparece en cada nodo |
| `src/engine/combat.ts` | Simulación del combate automático y reacciones |
| `src/engine/kits.ts` | Habilidades, definitivas y pasivas de cada personaje |
| `src/engine/game.ts` | Reglas de la partida: tienda, compras, fusiones, nodos y recompensas |
| `src/engine/bot.ts` | Jugador automático para probar el balance |
| `src/ui/` | Interfaz en React |
| `tests/` | Pruebas automáticas |

Para balancear, cambia números en `config.ts`, `bonds.ts` o `enemies.ts`; no hace falta tocar la lógica.

## Pruebas y balance

```bash
npm test                                   # pruebas automáticas
npx vite-node scripts/balance-report.ts 300  # informe de 300 partidas del jugador automático
```

El informe muestra, nodo por nodo, cuántas veces gana un jugador promedio y cuánto llena la barra. Con los valores actuales, el jugador automático pasa el Plano 1 casi siempre y gana la partida completa entre un 35% y un 50% de las veces; el Plano 3 es el más difícil.
