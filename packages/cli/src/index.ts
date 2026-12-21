import { createInterface } from 'node:readline'
import { ChessSession, parseMove, type Mode } from '@pawnword/chess'

const help = `pawnword [guided|custom] [--length N]
Play both sides. Enter source and destination (e2e4). For promotion append q, r, b or n.
Use confirm at the target count, then repeat and confirm again.
Commands: undo, redo, reset this entry (type reset), cancel, help, exit.
Local game only. No real accounts or data protection.`

export class Terminal {
  readonly game: ChessSession
  constructor(mode: Mode, length = 6) { this.game = new ChessSession(mode, length) }

  status() {
    const game = this.game
    switch (game.phase) {
      case 'welcome': return 'Welcome to Pawnword!'
      case 'match': return 'Match!'
      case 'mismatch': return 'Mismatch.'
      case 'ended': return 'Goodbye.'
    }
    const hint = game.hint
    const next = game.canConfirm ? 'Type confirm.' :
      game.position.blocked ? 'No legal moves. Undo or reset.' :
      game.position.turn + ' to move.' + (game.position.check ? ' Check!' : '')
    return `${game.phase} ${game.count}/${game.length} · ${next}` +
      (hint ? ` Try ${hint.move} (${hint.notation}).` : '')
  }

  input(text: string) {
    const command = text.trim().toLowerCase()
    const game = this.game
    let message = ''
    switch (command) {
      case 'help': message = help; break
      case 'undo': game.undo(); break
      case 'redo': game.redo(); break
      case 'reset': game.reset(); break
      case 'confirm':
        if (!game.confirm()) message = 'Finish the entry first.'
        break
      case 'exit': case 'cancel': game.end(); break
      default: {
        const move = parseMove(command)
        if (!move) message = 'Invalid input. Use coordinates or type help.'
        else if (game.canConfirm) message = 'Entry full.'
        else if (!game.play(move)) message = game.hint ? 'Follow the opening.' : 'Illegal move.'
      }
    }
    return (message ? message + '\n' : '') + this.status()
  }
}

export function run(args = process.argv.slice(2)) {
  if (args.includes('--help') || args.includes('-h')) return console.log(help)
  let length = 6
  let mode: Mode | undefined
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (!mode && (arg === 'guided' || arg === 'custom')) mode = arg
    else if (arg === '--length') length = Number(args[++i])
    else length = NaN
    if (!Number.isSafeInteger(length) || length < 1) {
      console.error(help)
      process.exitCode = 2
      return
    }
  }

  const choice = '1. Try Pawnword (Giuoco Piano)\n2. Create your own Pawnword\nChoose 1 or 2, help or exit.'
  const cli = createInterface({ input: process.stdin, output: process.stdout, terminal: false })
  let terminal: Terminal | undefined
  function start(selected: Mode) {
    terminal = new Terminal(selected, length)
    console.log(terminal.status())
  }
  console.log('Pawnword · Local game only. No real accounts or data protection. Type help for commands.')
  if (mode) start(mode)
  else console.log(choice)
  let closed = false
  function cancel() { cli.close() }
  process.once('SIGINT', cancel)
  cli.on('close', () => {
    closed = true
    terminal?.game.end()
    process.off('SIGINT', cancel)
  })
  cli.on('line', line => {
    if (closed) return
    const command = line.trim().toLowerCase()
    if (!terminal) {
      if (command === '1' || command === 'guided') start('guided')
      else if (command === '2' || command === 'custom') start('custom')
      else if (command === 'exit' || command === 'cancel') cancel()
      else console.log(command === 'help' ? help + '\n' + choice : choice)
      return
    }
    console.log(terminal.input(command))
    if (['welcome', 'match', 'mismatch', 'ended'].includes(terminal.game.phase)) cli.close()
  })
}
