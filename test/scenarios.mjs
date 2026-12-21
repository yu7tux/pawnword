const own = 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6'
const knights = 'g1f3 g8f6 b1c3 b8c6'
export const scenarios = [
  ['guided', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', 'welcome'],
  ['own', own + ' confirm ' + own + ' confirm', 'match'],
  ['different', own + ' confirm ' + own.replace('g8f6', 'c7c6') + ' confirm', 'mismatch'],
  ['transposition', knights + ' confirm b1c3 g8f6 g1f3 b8c6 confirm', 'mismatch', 4],
  ['invalid', 'e2e5', 'create'],
  ['end', own + ' confirm exit', 'ended'],
  ['edit', own + ' confirm undo d2d4 undo redo reset ' + own + ' confirm', 'match'],
  ['cancel', 'e2e4 cancel', 'ended']
].map(([name, text, result, length = 6]) => ({
  name, steps: text.split(' '), result, length, mode: name === 'guided' ? 'guided' : 'custom'
}))
