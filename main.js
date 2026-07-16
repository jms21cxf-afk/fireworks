import { startFireworks } from './fireworks.js'

const canvas = document.getElementById('fireworks')
const hint = document.getElementById('hint')
const start = document.getElementById('start')
let stopCurrent = null
let playing = false

function hideStart() {
  start.classList.add('hidden')
}

function showStart() {
  start.classList.remove('hidden')
}

function play() {
  if (playing) return
  playing = true
  hideStart()
  hint.classList.add('hidden')

  stopCurrent = startFireworks(canvas, {
    onEnd: () => {
      playing = false
      stopCurrent = null
      hint.classList.remove('hidden')
    },
  })
}

function tryAutoStart() {
  requestAnimationFrame(() => {
    play()
  })
}

start.addEventListener('click', play)
start.addEventListener('pointerdown', (event) => {
  event.preventDefault()
  play()
})

document.addEventListener('pointerdown', () => {
  if (!playing) play()
})

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !playing) {
    tryAutoStart()
  }
})

// iOS/Safari: 첫 터치 전 애니메이션이 멈출 수 있어 자동 시작 + 탭 버튼 둘 다 제공
tryAutoStart()
