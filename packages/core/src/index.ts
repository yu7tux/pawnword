/** Positions are immutable snapshots. Return undefined to reject an action. */
export interface Game<P, A> {
  start(): P
  copy(action: A): A
  apply(position: P, action: A): P | undefined
  equal(left: A, right: A): boolean
}

export type Phase = 'create' | 'repeat' | 'match' | 'mismatch' | 'ended'

export class Session<P, A> {
  #phase: Phase = 'create'
  #reference?: A[]
  #history: { position: P, action: A }[] = []
  #cursor = 0
  readonly #initial: P

  constructor(private readonly game: Game<P, A>, readonly length = 6) {
    if (!Number.isSafeInteger(length) || length < 1) throw new RangeError('Expected a positive length')
    this.#initial = game.start()
  }

  get phase() { return this.#phase }
  get position() { return this.#cursor ? this.#history[this.#cursor - 1].position : this.#initial }
  get count() { return this.#cursor }
  get canUndo() { return this.#cursor > 0 }
  get canRedo() { return this.#cursor < this.#history.length }
  get canConfirm() { return this.#cursor === this.length }
  get active() { return this.phase === 'create' || this.phase === 'repeat' }

  play(input: A) {
    if (!this.active || this.canConfirm) return false
    const action = this.game.copy(input)
    const position = this.game.apply(this.position, action)
    if (position === undefined) return false
    this.#history.splice(this.#cursor, Infinity, { position, action })
    this.#cursor++
    return true
  }

  undo() { if (this.canUndo) this.#cursor-- }
  redo() { if (this.canRedo) this.#cursor++ }
  reset() {
    this.#history = []
    this.#cursor = 0
  }

  confirm() {
    if (!this.canConfirm) return false
    const entry = this.#history.map(step => step.action)
    if (this.#reference) {
      const reference = this.#reference
      const match = entry.every((action, i) => this.game.equal(reference[i], action))
      this.end()
      this.#phase = match ? 'match' : 'mismatch'
    } else {
      this.#reference = entry
      this.#phase = 'repeat'
      this.reset()
    }
    return true
  }

  end() {
    this.reset()
    this.#reference = undefined
    this.#phase = 'ended'
  }
}
