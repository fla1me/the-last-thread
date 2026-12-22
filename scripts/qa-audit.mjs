import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const URL = getArg('--url', 'http://127.0.0.1:4173/');
const OUT_DIR = getArg(
  '--out',
  'C:\\Users\\Karan\\.gemini\\antigravity\\brain\\6cb0e45f-c066-4832-9853-f058a598e982\\screenshots',
);
const PREFIX = getArg('--prefix', '');
const SESSION = getArg('--session', 'tlt-qa-audit');

fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ab(...cmdArgs) {
  try {
    const out = execFileSync('agent-browser', ['--session', SESSION, ...cmdArgs], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 30000,
    });
    return out.trim();
  } catch (err) {
    const stdout = err.stdout ? err.stdout.toString() : '';
    const stderr = err.stderr ? err.stderr.toString() : '';
    throw new Error(`agent-browser ${cmdArgs.join(' ')} failed:\n${stdout}\n${stderr}`);
  }
}

function evalJson(expr) {
  const raw = ab('eval', `JSON.stringify(${expr})`);
  // agent-browser prints a JSON string literal (quoted); parse once or twice
  try {
    const first = JSON.parse(raw);
    return typeof first === 'string' ? JSON.parse(first) : first;
  } catch {
    return raw;
  }
}

function shot(name) {
  const file = path.join(OUT_DIR, `${PREFIX}${name}.png`);
  ab('screenshot', file);
  console.log(`[SHOT] ${file}`);
  return file;
}

async function measureFps(preset, durationMs = 2400) {
  ab('eval', `window.__TLT__.setPreset('${preset}')`);
  await sleep(600);
  // Measure actual rAF frames inside page for accuracy + read __TLT__.getFps()
  const samples = [];
  const start = Date.now();
  while (Date.now() - start < durationMs) {
    await sleep(400);
    const fps = evalJson(`window.__TLT__.getFps()`);
    if (typeof fps === 'number' && Number.isFinite(fps) && fps > 0) {
      samples.push(fps);
    }
  }
  const avg = samples.length ? Math.round((samples.reduce((a, b) => a + b, 0) / samples.length) * 10) / 10 : 0;
  return { preset, avgFps: avg, samples };
}

async function main() {
  const report = {
    url: URL,
    shots: [],
    checks: {},
    fps: {},
    console: '',
    errors: '',
  };

  try {
    ab('set', 'viewport', '1280', '720');
    ab('open', URL);
    ab('wait', '--fn', "Boolean(window.__TLT__ && window.__TLT__.getState().mode === 'menu')", '--timeout', '25000');
    await sleep(1400);

    // 01: Main Menu
    report.shots.push(shot('01_main_menu'));
    const initialState = evalJson('window.__TLT__.getState()');
    report.checks.initialMode = initialState.mode;
    report.checks.stitchableCount = initialState.stitchables?.length ?? 0;
    report.checks.grappleCount = initialState.grapplePoints?.length ?? 0;
    report.checks.unravelCount = initialState.unravelPuzzles?.length ?? 0;

    // 02: Gameplay Start in Colorless Valley
    ab('eval', 'window.__TLT__.startGame(false)');
    await sleep(1200);
    report.shots.push(shot('02_valley_start'));

    // 03: Close-up of Stitch (front-3/4 angle showing crochet ribs, button eyes, 3 crown loops, X brooch, split scarf & fuzz)
    const startSt = evalJson('window.__TLT__.getState()');
    const [spx, spy, spz] = startSt.playerPos;
    ab('eval', `window.__TLT__.setCameraPose([${spx + 1.18}, ${spy + 0.96}, ${spz - 1.65}], [${spx}, ${spy + 0.72}, ${spz}])`);
    await sleep(500);
    report.shots.push(shot('03_stitch_closeup'));

    // 04: Valley Bridge Mid-Stitching (dynamic from valley_bridge pos)
    const vb = startSt.stitchables.find((s) => s.id === 'valley_bridge');
    const vbx = vb ? vb.pos[0] : 0;
    const vby = vb ? vb.pos[1] : 10.5;
    const vbz = vb ? vb.pos[2] : 81.85;
    ab('eval', `window.__TLT__.releaseCamera(); window.__TLT__.teleport(${vbx}, ${vby + 1.5}, ${vbz + 8.5}); window.__TLT__.lookAt(${vbx}, ${vby}, ${vbz});`);
    await sleep(450);
    const stitchStarted = evalJson("window.__TLT__.stitchById('valley_bridge', false)");
    report.checks.valleyBridgeStitchStarted = stitchStarted;
    await sleep(1100);
    report.shots.push(shot('04_valley_bridge_stitching'));

    // 05: Valley Bridge Restored + Gorge Waterfall Vista
    await sleep(2500);
    const afterBridge = evalJson('window.__TLT__.getState()');
    report.checks.valleyBridgeRestored = afterBridge.restoredIds.includes('valley_bridge');
    ab('eval', `window.__TLT__.setCameraPose([${vbx + 12.5}, ${vby + 5.8}, ${vbz + 15.5}], [${vbx - 4.0}, ${vby - 1.2}, ${vbz - 1.5}])`);
    await sleep(500);
    report.shots.push(shot('05_valley_bridge_restored'));

    // 06: Emerald Forest BEFORE Green wave
    ab('eval', 'window.__TLT__.releaseCamera(); window.__TLT__.teleport(-66, 11.5, 22); window.__TLT__.setCameraPose([-54, 16.5, 33], [-76, 10.5, 12])');
    await sleep(600);
    report.shots.push(shot('06_forest_before'));

    // Test Unravel puzzle while in Forest
    const unravelOk = evalJson("window.__TLT__.unravelById('unravel_forest_bramble', true)");
    report.checks.forestUnravelOk = unravelOk;

    // 07: Emerald Forest AFTER Green restoration wave
    ab('eval', "window.__TLT__.unlockColor('green')");
    await sleep(4200);
    ab('eval', 'window.__TLT__.setCameraPose([-54, 16.5, 33], [-76, 10.5, 12])');
    await sleep(600);
    report.shots.push(shot('07_forest_after'));

    // 08: Azure Coast (Braided Yarn River & Waterfall Amphitheater after Blue wave)
    ab('eval', "window.__TLT__.unlockColor('blue')");
    ab('eval', 'window.__TLT__.teleport(78, 9.0, 12);');
    await sleep(4200);
    ab('eval', 'window.__TLT__.setCameraPose([72, 16.0, 10], [104, 11.5, -10])');
    await sleep(600);
    report.shots.push(shot('08_coast_river_waterfall'));

    // 09: Amber Village (Warm embroidered windows, button doors, awakened villagers after Yellow wave)
    ab('eval', "window.__TLT__.unlockColor('red'); window.__TLT__.unlockColor('yellow');");
    ab('eval', 'window.__TLT__.teleport(0, 11.0, 24);');
    await sleep(4200);
    ab('eval', 'window.__TLT__.setCameraPose([15, 15.2, 29], [-6, 10.5, 7])');
    await sleep(600);
    report.shots.push(shot('09_amber_village'));

    // 10: Unraveled Mountains & Grapple Points / Chasm Bridge / Alpine Peaks
    ab('eval', 'window.__TLT__.teleport(0, 17.0, -34); window.__TLT__.setCameraPose([18, 25.5, -22], [0, 18.0, -54])');
    await sleep(600);
    report.shots.push(shot('10_mountains_grapple'));

    // 11: Great Tree of Threads (all 4 colors restored — full 46m canopy vista)
    ab('eval', 'window.__TLT__.unlockAllColors(); window.__TLT__.teleport(0, 26.5, -76); window.__TLT__.setCameraPose([22, 35.0, -48], [0, 39.0, -102])');
    await sleep(700);
    report.shots.push(shot('11_great_tree'));

    // FPS Benchmarks in rich restored scene (Great Tree + Valley overlook)
    ab('eval', 'window.__TLT__.setCameraPose([15, 16.5, 32], [-4, 11.0, 0])');
    await sleep(400);
    report.fps.medium = await measureFps('medium');
    report.fps.high = await measureFps('high');
    report.fps.ultra = await measureFps('ultra');
    ab('eval', "window.__TLT__.setPreset('high')");
    await sleep(400);

    // 12: Settings Modal (with showFps enabled too)
    ab('eval', 'window.__TLT__.setSettings({ showFps: true }); window.__TLT__.openSettings();');
    await sleep(500);
    report.shots.push(shot('15_settings_modal'));
    ab('eval', 'window.__TLT__.closeSettings();');
    await sleep(300);

    // 13-15: Finale Sequence (Phase 2 Unravel, Phase 4 Epilogue, Phase 5 Title Card)
    ab('eval', 'window.__TLT__.triggerFinale();');
    await sleep(500);
    ab('eval', 'window.__TLT__.setFinaleTime(7.8);');
    await sleep(450);
    report.shots.push(shot('12_finale_unravel'));

    ab('eval', 'window.__TLT__.setFinaleTime(22.2);');
    await sleep(450);
    report.shots.push(shot('13_finale_epilogue'));

    ab('eval', 'window.__TLT__.setFinaleTime(27.0);');
    await sleep(500);
    report.shots.push(shot('14_finale_title_card'));

    // Check localStorage save persistence
    const hasSave = evalJson("Boolean(localStorage.getItem('tlt_save_v1') || Object.keys(localStorage).some(k => k.toLowerCase().includes('thread') || k.toLowerCase().includes('save') || k.toLowerCase().includes('tlt')))");
    report.checks.hasLocalStorageSave = hasSave;
    report.checks.finalState = evalJson('window.__TLT__.getState()');

    report.console = ab('console');
    report.errors = ab('errors');
  } finally {
    try {
      ab('close');
    } catch {
      // ignore close errors
    }
  }

  console.log('=== QA REPORT JSON ===');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
