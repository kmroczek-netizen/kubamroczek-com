"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/** Which feature-tree part is highlighted. Shared by the tree (HTML) and the 3D view. */
type Selection = {
  hovered: string | null; // from hover/focus in the tree or the 3D view
  pinned: string | null; // from clicking a row
  active: string | null; // what is actually highlighted (hovered wins)
  setHovered: (id: string | null) => void;
  togglePinned: (id: string) => void;
};

const Ctx = createContext<Selection | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [hovered, setHoveredState] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const setHovered = useCallback((id: string | null) => setHoveredState(id), []);
  const togglePinned = useCallback((id: string) => setPinned((p) => (p === id ? null : id)), []);
  const value = useMemo(
    () => ({ hovered, pinned, active: hovered ?? pinned, setHovered, togglePinned }),
    [hovered, pinned, setHovered, togglePinned],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSelection(): Selection {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSelection must be used inside <SelectionProvider>");
  return v;
}
