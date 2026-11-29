"use client";

import { useCallback } from "react";
import { useParent } from "../otaona/useParent";
import { addDays, todayIso } from "@/lib/demo/format";

export const DAILY_GOAL = 10;

export function useKid(section?: string) {
  const p = useParent();
  const mine = p.state.kidStars?.[p.child.id] ?? {};
  const total = Object.values(mine).reduce((a, b) => a + b, 0);
  const daily = p.state.kidDaily?.[p.child.id] ?? {};
  const today = todayIso();
  const todayStars = daily[today] ?? 0;
  // Ketma-ket o‘ynagan kunlar (bugun hali o‘ynamagan bo‘lsa, kechagidan sanaladi)
  let streak = 0;
  for (let i = todayStars ? 0 : 1; i < 365; i++) {
    if (daily[addDays(today, -i)]) streak++;
    else break;
  }
  const { addStar, child } = p;
  const star = useCallback(() => {
    if (section) addStar(child.id, section);
  }, [addStar, child.id, section]);
  return { ...p, stars: mine, totalStars: total, todayStars, streak, daily, star };
}
