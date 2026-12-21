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

  #limit?: number

  constructor(private readonly game: Game<P, A>, length: number | 'open' = 6) {
    if (length !== 'open') {
      if (!Number.isSafeInteger(length) || length < 1) throw new RangeError('Expected a positive length')
      this.#limit = length
    }
    this.#initial = game.start()
  }

  get phase() { return this.#phase }
  get position() { return this.#cursor ? this.#history[this.#cursor - 1].position : this.#initial }
  get count() { return this.#cursor }
  get canUndo() { return this.#cursor > 0 }
  get canRedo() { return this.#cursor < this.#history.length }
  /** Open entries grow until confirmed. Only the active prefix is visible. */
  get length() { return this.#limit ?? this.count }
  get actions() { return this.#history.slice(0, this.count).map(step => this.game.copy(step.action)) }
  get canConfirm() { return this.active && this.count > 0 && this.count === this.length }
  get active() { return this.phase === 'create' || this.phase === 'repeat' }

  play(input: A) {
    if (!this.active || this.count === this.#limit) return false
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
    if (this.#reference) {
      const match = this.checkAttempt()
      this.end()
      this.#phase = match ? 'match' : 'mismatch'
    } else {
      this.#limit = this.count
      this.#reference = this.actions
      this.#phase = 'repeat'
      this.reset()
    }
    return true
  }

  /** Compare only a complete attempt, clearing it but retaining the reference for retries. */
  checkAttempt(): boolean | undefined {
    const reference = this.#reference
    if (!reference || !this.canConfirm) return
    const match = this.#history.every(({action}, i) => this.game.equal(reference[i], action))
    this.reset()
    return match
  }

  end() {
    this.reset()
    this.#reference = undefined
    this.#phase = 'ended'
  }
}
