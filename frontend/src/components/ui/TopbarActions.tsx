import { useContext } from "react";
import { createPortal } from "react-dom";
import { TopbarSlotContext } from "./topbarSlot";

/** Renders its children inside the app topbar (right side). */
export const TopbarActions = ({ children }: { children: React.ReactNode }) => {
  const { slot } = useContext(TopbarSlotContext);
  return slot ? createPortal(children, slot) : null;
};
