import {config as C} from './data/birthdayConfig.js'
export const bgm = new Audio()
bgm.loop = true; bgm.preload = 'auto'; bgm.src = C.audio
let timer, wanted = false
export function fade(to, cb) {
  clearInterval(timer); let n = 0
  timer = setInterval(() => {
    n++
    try { bgm.volume = Math.max(0, Math.min(1, bgm.volume + (to > bgm.volume ? .05 : -.05))) } catch {}
    if (Math.abs(bgm.volume - to) < .06 || n > 40) { try { bgm.volume = to } catch {} clearInterval(timer); cb && cb() }
  }, 50)
}
export async function startMusic() { wanted = true; try { bgm.volume = 0 } catch {} await bgm.play(); fade(.6) }
export function stopMusic() { wanted = false; fade(0, () => bgm.pause()) }
// keep it going after tab/app switches
document.addEventListener('visibilitychange', () => { if (!document.hidden && wanted && bgm.paused) bgm.play().catch(() => {}) })
