const canvas = document.getElementById('c')
const ctx = canvas.getContext('2d')

// ─── Keywords ────────────────────────────────────────────────────────────────
const KEYWORDS = [
  '"minimal code, maximum isolation"',
  '"minimizes the blast radius"',
  '"isolation is key"',
  '"secure personal AI agent"',
  '"simpler, potentially safer"',
  '"just the code that I need, nothing else"',
  '"simple infrastructure anyone can build on"',

  'Docker', 'Docker Sandboxes', 'Apple Containers', 'containers',
  'isolation', 'OS-level sandboxing', 'container isolation',
  'blast radius', 'prompt injection', 'dependency bloat',
  'minimal code', 'auditable', 'headless runtime', 'radical minimalism',
  'secure by default', 'OneCLI', 'SKILL.md', 'skills', 'Markdown',
  'Claude Code', 'WhatsApp', 'Telegram', 'NanoCo',
  'Karpathy', 'Hacker News', '25K+ stars', 'open source',
  '500 lines', '4,000 lines', 'contributors', 'forks',

  'AI agents', 'agentic AI', 'multi-agent', 'orchestration', 'tool use',
  'autonomous', 'workflows', 'reasoning', 'memory',
  'subagents', 'hooks', 'MCP', 'TypeScript',
  'SDK', 'LLM', 'pipeline', 'planning', 'execution',
  'sandboxing', 'permissions', 'fast', 'precise', 'composable',
  'modular', 'scalable', 'intelligent', 'adaptive',
  'agent framework', 'devtools', 'developer-first', 'type-safe',
  'lightweight', 'extensible', 'production-ready', 'parallel',
  'coordination', 'agent loops', 'task routing',
  'Anthropic', 'Claude', 'context window', 'prompt engineering',

  'security', 'secure', 'attack surface', 'zero trust',
  'Gavriel Cohen', 'NanoCo', 'Lazer Cohen', 'nanoclaw.dev',
  'Wix', 'Qwibit', 'Clawdbot', 'NanoClaw>OpenClaw',
  'Mac Mini', 'always-on', 'background agents', 'cross-contamination',
  'token consumption', '35,000 tokens', '200K context',
  'DRY principle', 'file-length', 'refactor', 'one-shot features',
  'admin group', 'control group', 'internet access', 'data exfiltration',
  'remote code execution', 'malicious skills', 'unverified code',
  'enterprise', 'forward-deployed', 'commercial', 'VCs',
  'GitHub', 'stars', 'forks', 'contributors', 'community',
  'weekend build', '48 hours', 'viral', 'Hacker News post',
  'AI marketing', 'go-to-market', 'market research', 'blog posts',
  'WhatsApp groups', 'Slack', 'Telegram bots', 'scheduling',
  'skill files', '/add-telegram', 'setup wizard', 'no config',
  'full-stack', 'open source forever', 'free', 'MIT license',
  'audit in an afternoon', '350K lines', '800K lines', 'bloat',
]

const SHORT_WORDS = [
  'AI', 'TS', 'JS', 'OS', 'VM', 'CLI', 'API', 'DRY', 'MCP', 'LLM',
  'SDK', 'VCs', 'PR', 'CI', 'CD', 'UX', 'GPT', 'NaN', 'nano', 'claw',
  'bot', 'run', 'log', 'key', 'bug', 'fix', 'git', 'pip', 'bash',
  'SSH', 'env', 'dep', 'pkg', 'lib', 'src', 'app', 'dev', 'ops',
]

const SMALL_FONT_SIZES = [7, 8, 9, 10]
const LINE_H = 9
const WORD_GAP = 3
const LARGE_FONT = 'Arial Black, Impact, sans-serif'
const SMALL_FONT_FAMILY = 'monospace'
const TEAL = [86, 237, 215]

// ─── Claw SVG path (filter3 from logo) ───────────────────────────────────────
const CLAW_PATH_DATA =
  'M392.114 198.514C392.644 197.548 394.006 197.433 394.715 198.275C397.968 202.144 401.049 204.191 405.225 206.597C405.928 207.002 406.19 207.879 405.734 208.551C399.318 218.001 372.269 242.337 369.684 237.846C370.711 234.31 371.907 229.78 372.276 224.287C372.419 222.162 373.464 220.188 375.146 218.881C383.232 212.595 388.782 204.586 392.114 198.514Z ' +
  'M444.795 138.335C457.424 156.943 441.814 181.736 427.694 194.127C410.107 209.562 385.286 189.107 403.538 174.066C410.82 167.961 418.238 171.39 426.27 169.2C430.732 167.73 432.119 162.156 435.425 159.027C437.807 156.772 443.781 155.06 444.571 151.862C445.446 148.32 440.99 140.066 444.795 138.335Z ' +
  'M422.135 135.542C418.675 139.718 416.077 146.156 417.809 153.464C416.941 169.993 404.268 161.641 397.222 172.776C394.8 176.604 397.568 157.64 405.18 148.592C412.791 139.544 418.156 135.542 422.135 135.542Z'

const clawPath = new Path2D(CLAW_PATH_DATA)
// Tip of pincer (top of upper claw) = hotspot
const CLAW_TIP = { x: 444, y: 136 }
const CLAW_SCALE = 0.28
const CLAW_ROTATION = Math.PI * 0.2   // rotate right ~36deg

// ─── Physics constants (magnetic repulsion, no explosion) ────────────────────
const SPRING           = 0.035  // pull back to base position
const DAMPING          = 0.80   // drag — high = smooth, slow return
const REPULSION_RADIUS = 70     // px — magnetic influence zone
const REPULSION_STR    = 900    // repulsion strength
const MAX_FORCE        = 2.5    // cap per frame so it stays gentle

let placed = []
let W = 0, H = 0
let largeFontSize = 0

// ─── Build ────────────────────────────────────────────────────────────────────
function build() {
  W = canvas.width  = Math.max(window.innerWidth,  1400)
  H = canvas.height = Math.max(window.innerHeight, 400)

  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = W; maskCanvas.height = H
  const mctx = maskCanvas.getContext('2d')
  mctx.textAlign = 'center'; mctx.textBaseline = 'middle'

  let fontSize = 40
  while (fontSize < 1200) {
    mctx.font = `${fontSize}px ${LARGE_FONT}`
    if (mctx.measureText('NANOCLAW').width >= W * 0.94) break
    fontSize += 2
  }
  largeFontSize = fontSize

  mctx.fillStyle = 'white'
  mctx.font = `${fontSize}px ${LARGE_FONT}`
  mctx.fillText('NANOCLAW', W / 2, H / 2)

  const alphaData = mctx.getImageData(0, 0, W, H).data
  const inside = (x, y) =>
    x >= 0 && x < W && y >= 0 && y < H && alphaData[(y * W + x) * 4 + 3] > 40

  placed = []
  let wordIdx = 0
  const shuffled = [...KEYWORDS].sort(() => Math.random() - 0.5)
  const tempCtx = document.createElement('canvas').getContext('2d')

  for (let y = LINE_H; y < H - LINE_H / 2; y += LINE_H) {
    const sampleY = Math.round(y - LINE_H * 0.25)
    let inSpan = false, spanStart = 0

    for (let x = 0; x <= W; x++) {
      const isInside = inside(x, sampleY)
      if (!inSpan && isInside) { inSpan = true; spanStart = x + 3 }
      else if (inSpan && (!isInside || x === W)) {
        inSpan = false
        const spanEnd = x - 3
        const spanW = spanEnd - spanStart
        if (spanW < 10) continue

        const isNarrow = spanW < 40
        const pool = isNarrow ? SHORT_WORDS : shuffled
        const sz = isNarrow ? 6 : SMALL_FONT_SIZES[wordIdx % SMALL_FONT_SIZES.length]

        let cx = spanStart, poolIdx = wordIdx
        while (cx < spanEnd) {
          const word = pool[poolIdx % pool.length]
          const font = `${sz}px ${SMALL_FONT_FAMILY}`
          tempCtx.font = font
          const ww = tempCtx.measureText(word).width

          if (cx + ww > spanEnd) {
            let fitted = false
            for (let a = 1; a < Math.min(SHORT_WORDS.length, pool.length); a++) {
              const alt = pool[(poolIdx + a) % pool.length]
              const aw = tempCtx.measureText(alt).width
              if (cx + aw <= spanEnd) {
                placed.push({ x: cx, y, curX: cx, curY: y, vx: 0, vy: 0,
                  text: alt, font, sz, baseX: cx, baseY: y,
                  phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 0.6,
                  scale: 1, exploded: false })
                cx += aw + WORD_GAP; poolIdx += a + 1; fitted = true; break
              }
            }
            if (!fitted) break
          } else {
            placed.push({ x: cx, y, curX: cx, curY: y, vx: 0, vy: 0,
              text: word, font, sz, baseX: cx, baseY: y,
              phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 0.6,
              scale: 1, exploded: false })
            cx += ww + WORD_GAP; poolIdx++
          }
        }
        wordIdx = poolIdx
      }
    }
  }
}

// ─── Mouse ────────────────────────────────────────────────────────────────────
let mouse = { x: -9999, y: -9999 }
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect()
  mouse.x = e.clientX - r.left
  mouse.y = e.clientY - r.top
})
canvas.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999 })

// ─── Animation ────────────────────────────────────────────────────────────────
let t = 0

function draw() {
  t += 0.018
  requestAnimationFrame(draw)

  ctx.fillStyle = '#08080e'
  ctx.fillRect(0, 0, W, H)

  // Claw tip position in canvas space
  const tipX = mouse.x
  const tipY = mouse.y

  // Find single closest word to claw tip
  let closestWord = null, closestDist = Infinity
  for (const w of placed) {
    const dx = w.curX - tipX
    const dy = w.curY - tipY
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d < REPULSION_RADIUS * 1.3 && d < closestDist) { closestDist = d; closestWord = w }
  }

  for (const w of placed) {
    const dx = w.curX - tipX
    const dy = w.curY - tipY
    const dist = Math.sqrt(dx * dx + dy * dy)

    // Continuous magnetic repulsion — gentle push, falls off with distance
    if (dist < REPULSION_RADIUS && dist > 1) {
      const force = Math.min(REPULSION_STR / (dist * dist), MAX_FORCE)
      w.vx += (dx / dist) * force
      w.vy += (dy / dist) * force
    }

    // Spring back to base position
    w.vx += (w.baseX - w.curX) * SPRING
    w.vy += (w.baseY - w.curY) * SPRING

    // Damping (drag)
    w.vx *= DAMPING
    w.vy *= DAMPING

    w.curX += w.vx
    w.curY += w.vy

    // Ambient pulse
    const wave = Math.sin(t * w.speed + w.phase + w.baseX * 0.003)
    const alpha = 0.25 + 0.75 * (0.5 + 0.5 * wave)

    // Only spotlight the single closest word
    const isSpotlit = w === closestWord
    const targetScale = isSpotlit ? 2.4 : 1
    w.scale = w.scale + (targetScale - w.scale) * 0.1

    ctx.save()
    ctx.font = w.font
    ctx.textBaseline = 'alphabetic'
    const hw = ctx.measureText(w.text).width * 0.5
    ctx.translate(w.curX + hw, w.curY)
    ctx.scale(w.scale, w.scale)
    ctx.fillStyle = isSpotlit
      ? `rgba(255, 255, 255, 1)`
      : `rgba(${TEAL[0]}, ${TEAL[1]}, ${TEAL[2]}, ${alpha})`
    ctx.fillText(w.text, -hw, 0)
    ctx.restore()
  }

  // ─── Draw claw at cursor ─────────────────────────────────────────────────
  if (mouse.x > 0) {
    ctx.save()
    ctx.translate(tipX, tipY)
    ctx.rotate(CLAW_ROTATION)
    ctx.scale(CLAW_SCALE, CLAW_SCALE)
    ctx.translate(-CLAW_TIP.x, -CLAW_TIP.y)
    ctx.fillStyle = `rgba(60, 175, 158, 0.85)`
    ctx.fill(clawPath)
    ctx.restore()
  }
}

// Hide default cursor
canvas.style.cursor = 'none'

build()
draw()
window.addEventListener('resize', build)
