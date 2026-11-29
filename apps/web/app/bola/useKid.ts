"use client";

import { useCallback } from "react";
import { useParent } from "../otaona/useParent";

export function useKid(section?: string) {
  const p = useParent();
  const mine = p.state.kidStars?.[p.child.id] ?? {};
  const total = Object.values(mine).reduce((a, b) => a + b, 0);
  const { addStar, child } = p;
  const star = useCallback(() => {
    if (section) addStar(child.id, section);
  }, [addStar, child.id, section]);
  return { ...p, stars: mine, totalStars: total, star };
}
