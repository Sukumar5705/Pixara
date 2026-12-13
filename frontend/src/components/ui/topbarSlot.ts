import { createContext } from "react";

/** The DOM node in the topbar where pages render their actions. */
export const TopbarSlotContext = createContext<{
  slot: HTMLElement | null;
  setSlot: (el: HTMLElement | null) => void;
}>({ slot: null, setSlot: () => {} });
