/**
 * src/tests/workflow.test.tsx
 * Homepage workflow section: tablist semantics, selection, keyboard, mobile layout.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import WorkflowSection from "../components/workflow/WorkflowSection";
import HomePage from "../pages/public/HomePage";

let observerCallback: IntersectionObserverCallback | null = null;

function stubEnvironment(desktop: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;

  class FakeObserver {
    constructor(cb: IntersectionObserverCallback) { observerCallback = cb; }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
}

const renderSection = () =>
  render(<MemoryRouter><WorkflowSection id="workflow" eyebrow="How Pixara works" /></MemoryRouter>);

describe("WorkflowSection (desktop)", () => {
  beforeEach(() => stubEnvironment(true));
  afterEach(() => { vi.unstubAllGlobals(); observerCallback = null; });

  it("renders six tabs with the first selected", () => {
    renderSection();
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(6);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("tabindex", "0");
    expect(tabs[1]).toHaveAttribute("tabindex", "-1");
  });

  it("selects a step on click and updates stage tag, progress and panel", async () => {
    renderSection();
    await userEvent.click(screen.getAllByRole("tab")[2]);
    expect(screen.getAllByRole("tab")[2]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("STAGE 03 / 06")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
    const panel = document.getElementById("wf-panel-curate")!;
    expect(panel).toHaveAttribute("data-active", "true");
    expect(document.getElementById("wf-panel-events")).toHaveAttribute("data-active", "false");
  });

  it("supports arrow, Home and End keys with wrap", async () => {
    renderSection();
    const tabs = () => screen.getAllByRole("tab");
    tabs()[0].focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(tabs()[5]).toHaveAttribute("aria-selected", "true");
    expect(tabs()[5]).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(tabs()[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{End}");
    expect(tabs()[5]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    expect(tabs()[0]).toHaveAttribute("aria-selected", "true");
  });

  it("ignores scroll updates right after a click, but accepts them later", async () => {
    renderSection();
    const tabs = screen.getAllByRole("tab");
    await userEvent.click(tabs[1]);
    const fire = (i: number) =>
      act(() => observerCallback!([{ isIntersecting: true, target: tabs[i] } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    // Observer was created with the tab elements registered in stepRefs.
    fire(4);
    expect(screen.getAllByRole("tab")[1]).toHaveAttribute("aria-selected", "true");
    const now = performance.now();
    vi.spyOn(performance, "now").mockReturnValue(now + 5000);
    fire(4);
    expect(screen.getAllByRole("tab")[4]).toHaveAttribute("aria-selected", "true");
    vi.restoreAllMocks();
  });
});

describe("WorkflowSection (mobile)", () => {
  beforeEach(() => stubEnvironment(false));
  afterEach(() => vi.unstubAllGlobals());

  it("renders six stacked steps and no tablist", () => {
    renderSection();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByText("Start with the event.")).toBeInTheDocument();
  });
});

describe("HomePage", () => {
  beforeEach(() => stubEnvironment(true));
  afterEach(() => vi.unstubAllGlobals());

  it("links to login and register and avoids unverified claims", () => {
    const { container } = render(<MemoryRouter><HomePage /></MemoryRouter>);
    const header = screen.getByRole("navigation", { name: "Primary" });
    expect(within(header).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(within(header).getByRole("link", { name: "Create account" })).toHaveAttribute("href", "/register");
    const text = container.textContent ?? "";
    for (const banned of ["bcrypt", "MongoDB", "b2://", "482910", "Backblaze"]) {
      expect(text).not.toContain(banned);
    }
  });
});
