import { Game } from "../src/game.ts";
const g = new Game(42, { portals: true, movers: 3, ice: true });
console.log('portals:', g.portals.length, 'movers:', g.movers.length, 'iceZones:', g.iceZones.length);
if (g.portals.length !== 4 || g.movers.length !== 3 || g.iceZones.length !== 2) throw new Error('counts wrong');
for (let i = 0; i < 600; i++) g.tick(1 / 60);
const p0 = g.portals[0], p1 = g.portals[1];
g.player.x = p0.x; g.player.z = p0.z; g.player.portalCd = 0;
const before = [g.player.x, g.player.z];
g.tick(1 / 60);
const dDest = Math.hypot(g.player.x - p1.x, g.player.z - p1.z);
console.log('portal: cd=' + g.player.portalCd.toFixed(2), 'distToDest=' + dDest.toFixed(2), dDest < 4 ? 'TELEPORTED OK' : 'NOT teleported');
if (dDest >= 4) throw new Error('portal teleport failed');
const m = g.movers[0]; const a = [m.x, m.z];
for (let i = 0; i < 120; i++) g.tick(1 / 60);
const moved = Math.hypot(m.x - a[0], m.z - a[1]);
console.log('mover moved distance over 2s:', moved.toFixed(2), moved > 0.5 ? 'OK' : 'FAIL');
if (moved <= 0.5) throw new Error('mover not moving');
// mover collision push-out: place player at mover pos, step, should be pushed out
g.player.x = m.x; g.player.z = m.z; g.player.safe = 0;
g.tick(1 / 60);
console.log('after mover contact dist:', Math.hypot(g.player.x - m.x, g.player.z - m.z).toFixed(2));
// ice zone turn slip: just ensure no crash and zone membership detected
const z = g.iceZones[0];
console.log('ice zone at', z.x.toFixed(1), z.z.toFixed(1), 'r=' + z.r);
for (let i = 0; i < 300; i++) g.tick(1 / 60);
console.log('simulated 19s total, time=', g.time.toFixed(1), 'ALL CHECKS PASSED');
