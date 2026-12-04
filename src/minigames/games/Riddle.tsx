"use client";

import { useContent } from "@/src/content/useContent";
import { Figure } from "@/src/art/figures";
import { Campfire } from "@/src/art/props";
import { QuizRunner } from "./Quiz";
import type { GameProps } from "../types";

/** The Shepherd's Riddle — the old shepherd by the fire asks three riddles. */
export default function Riddle({ ctl }: GameProps) {
  const { riddles } = useContent();
  const questions = riddles.map((r) => ({ id: r.id, question: r.riddle, options: r.options, answer: r.answer, explanation: r.explanation }));
  return (
    <QuizRunner
      ctl={ctl}
      questions={questions}
      label="Riddle"
      aside={
        <svg width="130" height="150" viewBox="-70 -130 140 150" aria-hidden="true">
          <Campfire x={30} y={8} s={0.55} />
          <Figure x={-10} y={10} size={120} look="shepherdOld" pose="staff" />
        </svg>
      }
      finish={() => "“You have a shepherd’s wisdom!” The old shepherd smiles and gives you his wooden whistle."}
    />
  );
}
