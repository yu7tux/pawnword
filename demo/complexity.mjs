// Standard chess only. Initial-position perft counts (exact depth, transpositions included).
// https://www.chessprogramming.org/Perft_Results#Initial_Position
// https://github.com/jniemann66/juddperft
// Uniform choices vs human choices: https://pages.nist.gov/800-63-4/sp800-63b/passwords/
const rows = [
  [1n],
  [20n, 26, 1, 0, 'k'],
  [400n, 52, 1, 1, 'K7'],
  [8902n, 26, 2, 1, 'km7'],
  [197281n, 26, 3, 1, 'kmz7'],
  [4865609n, 26, 4, 1, 'kmzp7'],
  [119060324n, 26, 5, 1, 'kmzpa7'],
  [3195901860n, 26, 6, 1, 'kmzpaq7'],
  [84998978956n, 26, 7, 1, 'kmzpaqt7'],
  [2439530234167n, 26, 8, 1, 'kmzpaqtr7'],
  [69352859712417n, 26, 7, 4, 'kmzpaqt7392'],
  [2097651003696806n, 26, 8, 4, 'kmzpaqtr7392'],
  [62854969236701747n, 26, 9, 4, 'kmzpaqtrv7392'],
  [1981066775000396239n, 26, 13, 0, 'kmzpaqtrvhsbx'],
  [61885021521585529237n, 26, 14, 0, 'kmzpaqtrvhsbxj'],
  [2015099950053364471960n, 26, 15, 0, 'kmzpaqtrvhsbxjf']
]
const format = n => n.toLocaleString('en-US')

export function complexity(depth) {
  if (!Number.isInteger(depth) || !rows[depth]) return
  const [count, alphabet, letters, digits, example] = rows[depth]
  if (!depth) return {count, bits:'0.00'}
  const bits = Math.log2(Number(count)).toFixed(2)
  const combinations = BigInt(alphabet)**BigInt(letters) * 10n**BigInt(digits)
  const pattern = letters+' '+(alphabet === 26 ? 'lowercase' : 'mixed-case')+
    (letters === 1 ? ' letter' : ' letters')+(digits ? ' + '+digits+(digits === 1 ? ' digit' : ' digits') : '')
  const text = 'Pawnword · '+depth+(depth === 1 ? ' move' : ' moves')+' · '+format(count)+
    ' possible sequences · '+bits+' bits maximum entropy · Comparable format: '+
    pattern+' ('+format(combinations)+' combinations).'
  return {count, bits, alphabet, letters, digits, example, combinations, pattern, text}
}

// Accept only public state. Never read the board, history or revealed input.
export function panel(root, signal) {
  const $ = id => root.querySelector('#'+id)
  const node = $('complexity')
  const copy = $('copy')
  let previous, current, animation
  copy.addEventListener('click', async () => {
    const row = current
    if (!row) return
    try {
      await navigator.clipboard.writeText(row.text)
      if (current !== row) return
      copy.textContent = 'Copied'
      $('manual').hidden = true
      $('announcement').textContent = 'Copied'
    } catch {
      if (current !== row) return
      copy.textContent = 'Copy stats'
      $('manual').textContent = row.text
      $('manual').hidden = false
      $('announcement').textContent = 'Select and copy the text below.'
    }
  }, {signal})

  return function update(depth) {
    if (depth === previous) return
    previous = depth
    animation?.cancel()
    current = undefined
    copy.textContent = 'Copy stats'
    $('manual').hidden = true
    for (const id of ['manual','announcement','sequences','bits','pattern','example','combinations','entropy','formula','empty']) {
      $(id).textContent = ''
    }
    node.hidden = depth === null
    $('stats').hidden = true
    if (depth === null || depth === 'guided' || !depth || !rows[depth]) {
      node.querySelector('details').open = false
      if (depth !== null) {
        $('empty').textContent = depth === 'guided' ? 'Guided example · The moves are public and fixed.' :
          depth ? 'Exact counts are available for the first 15 moves.' : 'Play a move to see the possibilities.'
        $('announcement').textContent = $('empty').textContent
      }
      return
    }
    current = complexity(depth)
    const {count,bits,alphabet,letters,digits,example,combinations,pattern,text} = current
    $('stats').hidden = false
    $('sequences').textContent = format(count)
    $('bits').textContent = bits+' bits'
    $('example').textContent = example
    $('pattern').textContent = pattern
    $('combinations').textContent = format(combinations)+' possible combinations'
    $('entropy').textContent = 'Hmax = log₂ N('+depth+') = log₂ '+format(count)+' ≈ '+bits+' bits.'
    $('formula').textContent = 'M = A^L × 10^D = '+alphabet+'^'+letters+' × 10^'+digits+' = '+format(combinations)+'.'
    $('announcement').textContent = text
    // Animate the exact string, never intermediate or rounded values.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && $('sequences').animate) {
      animation = $('sequences').animate([{opacity:.35,color:'#a74321'},{opacity:1,color:'#143c34'}],250)
    }
  }
}
