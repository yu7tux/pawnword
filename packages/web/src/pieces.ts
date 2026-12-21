// Original 48-unit silhouettes. The fill and stroke reverse for the two sides.
const shapes: Record<string,string> = {
  P: '<path d="M13 37Q13 32 19 27L20 22A8 8 0 1 1 28 22L29 27Q35 32 35 37Z"/><path d="M18 24H30"/>',
  R: '<path d="M12 37L16 31V20L11 16V7H17V12H21V7H27V12H31V7H37V16L32 20V31L36 37Z"/><path d="M16 20H32M16 31H32"/>',
  B: '<path d="M13 37Q14 32 20 29V26Q6 20 24 7Q42 20 28 26V29Q34 32 35 37Z"/><circle cx="24" cy="6" r="2.7"/><path d="M29 12L23 19M18 27H30M18 31H30"/>',
  N: '<path d="M13 37Q14 31 21 27Q27 23 25 18L16 24L11 23L8 19L16 10L16 5L22 8L25 5L26 9Q38 12 37 37Z"/><path d="M28 13Q34 19 32 30M15 16L17 15M11 20L12 20"/>',
  Q: '<path d="M14 36L9 15L18 23L24 10L30 23L39 15L34 36Z"/><circle cx="9" cy="13" r="3"/><circle cx="39" cy="13" r="3"/><circle cx="24" cy="8" r="3"/><path d="M14 30Q24 27 34 30M14 33H34"/>',
  K: '<path d="M24 4V14M19 8H29" stroke-width="3"/><path d="M14 36L15 30Q3 14 16 15Q19 15 24 20Q29 15 32 15Q45 14 33 30L34 36Z"/><path d="M24 20V26M15 30Q24 26 33 30M15 33H33"/>'
}
export function piece(letter: string) {
  const white = letter === letter.toUpperCase()
  const ink = '#172f2c'
  const paper = '#fff9e8'
  const body = shapes[letter.toUpperCase()]
  return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="${white ? paper : ink}"
    stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
    ${white ? body : body.replace(/<path d="([^"]+)"\/>$/, '<path stroke="#edeee0" stroke-width="1.5" d="$1"/>')}
    <path d="M12 36H36L39 41H9Z"/>
  </svg>`
}
