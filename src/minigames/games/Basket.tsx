"use client";

/** Prepare the Village Basket — fill three customers' orders exactly. */
import { useEffect, useMemo, useState } from "react";
import { BASKET_ITEMS, BASKET_ORDERS, type BasketItemId } from "@/src/content/games";
import { audio } from "@/src/audio/engine";
import { Button } from "@/src/ui/kit";
import { ItemIcon } from "../icons";
import { useDrag } from "../useDrag";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";

type Counts = Partial<Record<BasketItemId, number>>;

export function diffOrder(want: Counts, have: Counts) {
  const missing: BasketItemId[] = [];
  const extra: BasketItemId[] = [];
  for (const { id } of BASKET_ITEMS) {
    const w = want[id] ?? 0;
    const h = have[id] ?? 0;
    if (h < w) missing.push(id);
    if (h > w) extra.push(id);
  }
  return { missing, extra, ok: missing.length === 0 && extra.length === 0 };
}

const label = (id: BasketItemId) => BASKET_ITEMS.find((b) => b.id === id)!.label.toLowerCase();

export default function Basket({ ctl }: GameProps) {
  const [orderIdx, setOrderIdx] = useState(0);
  const [have, setHave] = useState<Counts>({});
  const [glow, setGlow] = useState<BasketItemId | null>(null);
  const order = BASKET_ORDERS[orderIdx];
  const d = useMemo(() => diffOrder(order.want, have), [order, have]);

  useEffect(() => {
    ctl.setProgress(orderIdx, BASKET_ORDERS.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderIdx]);

  // Hints: 1st = highlight a needed item; 2nd+ = add it for the visitor.
  useHint(ctl, (tick) => {
    if (tick === 0) return;
    const need = d.missing[0];
    const extra = d.extra[0];
    if (extra) {
      ctl.feedback(`Hint: there is too much ${label(extra)} in the basket — click it in the basket to take one out.`, "hint");
      return;
    }
    if (!need) {
      ctl.feedback("Hint: the basket looks right — press “Deliver order”.", "hint");
      return;
    }
    if (tick === 1) {
      setGlow(need);
      ctl.feedback(`Hint: the order still needs ${label(need)}. It’s glowing on the shelf.`, "hint");
    } else {
      add(need);
      ctl.feedback(`Hint: I added ${label(need)} for you.`, "hint");
    }
  });

  function add(id: BasketItemId) {
    audio.sfx("drop");
    setHave((h) => ({ ...h, [id]: Math.min(5, (h[id] ?? 0) + 1) }));
    setGlow((g) => (g === id ? null : g));
  }
  function remove(id: BasketItemId) {
    audio.sfx("click");
    setHave((h) => {
      const n = (h[id] ?? 0) - 1;
      const next = { ...h };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });
  }

  function deliver() {
    if (d.ok) {
      audio.sfx("success");
      if (orderIdx + 1 >= BASKET_ORDERS.length) {
        ctl.setProgress(BASKET_ORDERS.length, BASKET_ORDERS.length);
        ctl.complete("All three households have fresh bread tonight. The baker thanks you warmly!");
        return;
      }
      ctl.feedback(`${order.customer} is delighted! Here comes the next order…`, "good");
      setOrderIdx((i) => i + 1);
      setHave({});
      return;
    }
    audio.sfx("wrong");
    const parts = [];
    if (d.missing.length) parts.push(`still needs ${d.missing.map(label).join(", ")}`);
    if (d.extra.length) parts.push(`has too much ${d.extra.map(label).join(", ")}`);
    ctl.feedback(`Almost! The basket ${parts.join(" and ")}.`, "try");
  }

  const { bind, ghost, drag } = useDrag(
    (item, target) => {
      if (target === "basket") add(item as BasketItemId);
    },
    (item) => <ItemIcon id={item} size={72} />,
  );

  const inBasket = BASKET_ITEMS.filter((b) => (have[b.id] ?? 0) > 0);

  return (
    <div className={st.basketGame}>
      <section className={st.orderCard} aria-label={`Order ${orderIdx + 1} of ${BASKET_ORDERS.length}`}>
        <p className={st.small}>
          Order {orderIdx + 1} of {BASKET_ORDERS.length}
        </p>
        <h3 className={st.h3}>{order.customer}</h3>
        <p className={st.quote}>{order.note}</p>
        <ul className={st.orderList}>
          {BASKET_ITEMS.filter((b) => order.want[b.id]).map((b) => {
            const w = order.want[b.id]!;
            const h = have[b.id] ?? 0;
            const ok = h === w;
            return (
              <li key={b.id} data-state={ok ? "ok" : h > w ? "over" : "need"}>
                <ItemIcon id={b.id} size={36} />
                <span>
                  {w} × {b.label}
                </span>
                <span className={st.count} aria-label={`${h} in basket`}>
                  {ok ? "✓" : `${h}/${w}`}
                </span>
              </li>
            );
          })}
        </ul>
        <Button onClick={deliver} data-testid="basket-deliver">
          Deliver order
        </Button>
      </section>

      <section className={st.basketArea}>
        <div className={`${st.basket} ${drag?.over === "basket" ? st.dropOver : ""}`} data-drop="basket" aria-label="Basket">
          <svg viewBox="-60 -40 120 80" className={st.basketArt} aria-hidden="true">
            <path d="M-52 -10 L52 -10 L42 34 L-42 34 Z" fill="#a8803e" stroke="#5e441c" strokeWidth="2" />
            <path d="M-50 0 H50 M-47 10 H47 M-45 20 H45 M-30 -10 L-26 34 M-10 -10 L-9 34 M10 -10 L9 34 M30 -10 L26 34" stroke="#6e521f" strokeWidth="1.5" />
            <path d="M-40 -10 Q0 -60 40 -10" stroke="#6e521f" strokeWidth="5" fill="none" />
          </svg>
          <div className={st.basketItems}>
            {inBasket.length === 0 && <p className={st.small}>Drag or click items to fill the basket</p>}
            {inBasket.map((b) =>
              Array.from({ length: have[b.id]! }).map((_, k) => (
                <button key={`${b.id}-${k}`} type="button" className={st.inBasket} onClick={() => remove(b.id)} aria-label={`Remove one ${b.label} from basket`}>
                  <ItemIcon id={b.id} size={46} />
                </button>
              )),
            )}
          </div>
        </div>
        <p className={st.small} aria-live="polite">
          In the basket: {inBasket.length ? inBasket.map((b) => `${have[b.id]} ${b.label.toLowerCase()}`).join(", ") : "nothing yet"}
        </p>
      </section>

      <section className={st.shelf} aria-label="Baker’s shelf">
        <h3 className={st.h3small}>Baker’s shelf</h3>
        <div className={st.shelfItems}>
          {BASKET_ITEMS.map((b) => (
            <button key={b.id} type="button" className={`${st.shelfItem} ${glow === b.id ? st.glow : ""}`} {...bind(b.id)} onClick={() => add(b.id)} aria-label={`Add ${b.label} to basket`} data-testid={`shelf-${b.id}`}>
              <ItemIcon id={b.id} size={60} />
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </section>
      {ghost}
    </div>
  );
}
