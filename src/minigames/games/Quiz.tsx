"use client";

/** Multiple-choice runner used by the Bible quiz, riddles and single story questions. */
import { useEffect, useState, type ReactNode } from "react";
import { useContent } from "@/src/content/useContent";
import type { QuizQuestion } from "@/src/content/types";
import { audio } from "@/src/audio/engine";
import { Button } from "@/src/ui/kit";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";

export function QuizRunner({
  ctl,
  questions,
  aside,
  label = "Question",
  finish,
}: GameProps & { questions: QuizQuestion[]; aside?: ReactNode; label?: string; finish?: (score: number, total: number) => string }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [firstTry, setFirstTry] = useState(0);
  const [tries, setTries] = useState(0);
  const q = questions[idx];
  const solved = picked === q.answer;

  useEffect(() => {
    ctl.setProgress(idx + (solved ? 1 : 0), questions.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, solved]);

  // Hint: remove one wrong answer per press (always keeps the right answer and one other).
  useHint(ctl, (tick) => {
    if (tick === 0 || solved) return;
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer && !eliminated.includes(i) && i !== picked);
    if (wrong.length > 1) {
      setEliminated((e) => [...e, wrong[0]]);
      ctl.feedback("Hint: one wrong answer has been removed.", "hint");
    } else ctl.feedback(q.ref ? `Hint: look at ${q.ref}.` : "Hint: think about who was there that night.", "hint");
  });

  function choose(i: number) {
    if (solved) return;
    setPicked(i);
    if (i === q.answer) {
      audio.sfx("success");
      if (tries === 0) setFirstTry((n) => n + 1);
      ctl.feedback("That’s right!", "good");
    } else {
      audio.sfx("wrong");
      setTries((t) => t + 1);
      setEliminated((e) => [...e, i]);
      ctl.feedback("Not quite — have another try.", "try");
    }
  }

  function next() {
    if (idx + 1 >= questions.length) {
      ctl.setProgress(questions.length, questions.length);
      ctl.complete(finish ? finish(firstTry, questions.length) : undefined);
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setEliminated([]);
    setTries(0);
    ctl.feedback("");
  }

  return (
    <div className={st.quiz}>
      <div className={aside ? st.shepherd : undefined}>
        {aside}
        <div style={{ flex: 1 }}>
          <p className={st.small}>
            {label} {idx + 1} of {questions.length}
          </p>
          <p className={st.question} id="q-text">
            {q.question}
          </p>
        </div>
      </div>
      <div className={st.options} role="group" aria-labelledby="q-text">
        {q.options.map((o, i) => {
          const state = solved && i === q.answer ? "right" : eliminated.includes(i) ? (picked === i ? "wrong" : "dim") : undefined;
          return (
            <button key={i} type="button" className={st.option} data-state={state} disabled={solved || eliminated.includes(i)} onClick={() => choose(i)} data-testid={`option-${i}`}>
              <span className={st.letter} aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{o}</span>
              {state === "right" && <span className="sr-only">(correct)</span>}
              {state === "wrong" && <span className="sr-only">(not correct)</span>}
            </button>
          );
        })}
      </div>
      {solved && (
        <div className={st.explain} role="status">
          <strong>{q.ref ? `${q.ref} · ` : ""}</strong>
          {q.explanation}
        </div>
      )}
      {solved && (
        <div className={st.row}>
          <Button data-autofocus onClick={next} data-testid="quiz-next" autoFocus>
            {idx + 1 >= questions.length ? "Finish" : "Next question →"}
          </Button>
        </div>
      )}
    </div>
  );
}

export function BibleQuiz({ ctl }: GameProps) {
  const { quiz } = useContent();
  return (
    <QuizRunner
      ctl={ctl}
      questions={quiz}
      finish={(score, total) => `You answered ${score} of ${total} questions on the first try — and you found every answer in the end. The villagers clap for you!`}
    />
  );
}

export function InnQuestion({ ctl }: GameProps) {
  const { innQuestion } = useContent();
  return <QuizRunner ctl={ctl} questions={innQuestion} finish={() => "The innkeeper nods. Follow the lantern-lit path to the stable."} />;
}

export function JourneyQuestion({ ctl }: GameProps) {
  const { journeyQuestion } = useContent();
  return <QuizRunner ctl={ctl} questions={journeyQuestion} finish={() => "The road south is open. Bethlehem awaits!"} />;
}
