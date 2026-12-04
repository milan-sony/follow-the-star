export type FeedbackTone = "good" | "try" | "hint" | "info";

/** What the shell gives every mini-game. */
export interface GameCtl {
  /** register the handler called when the visitor presses Hint (tick = 1, 2, 3… for progressively stronger hints) */
  registerHint: (fn: ((tick: number) => void) | null) => void;
  setProgress: (done: number, total: number) => void;
  feedback: (text: string, tone?: FeedbackTone) => void;
  complete: (message?: string) => void;
}

export interface GameProps {
  ctl: GameCtl;
}

