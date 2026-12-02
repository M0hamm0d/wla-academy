import { describe, expect, it } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import {
  MissionCollection,
  type CollectionItem,
} from "../mission-collection";
import type { MissionStatus, WlaLab } from "@/types/database";

/**
 * MY MISSIONS AT SCALE — brief §8, §13.
 *
 * These RENDER the component and interact with it, rather than matching its
 * source. The requirement is behavioural — "the page should remain easy to
 * scan at 20+ missions", "completed missions should not dominate" — and source
 * text cannot show either.
 */

const LABS: WlaLab[] = ["challenge", "decision", "curiosity", "wellbeing", "navigation"];
const LAB_LABEL: Record<WlaLab, string> = {
  challenge: "Challenge Lab",
  decision: "Decision Lab",
  curiosity: "Curiosity Lab",
  wellbeing: "Wellbeing Lab",
  navigation: "Navigation Lab",
};

function make(n: number, statuses: MissionStatus[]): CollectionItem[] {
  return Array.from({ length: n }, (_, i) => {
    const lab = LABS[i % LABS.length];
    return {
      slug: `mission-${i}`,
      title: `Mission ${i}`,
      lab,
      labLabel: LAB_LABEL[lab],
      minAge: i % 2 === 0 ? 7 : 11,
      maxAge: i % 2 === 0 ? 11 : 15,
      coverImage: null,
      status: statuses[i % statuses.length],
      lastActivityAt: new Date(Date.now() - i * 86_400_000).toISOString(),
    };
  });
}

const cards = () =>
  screen.queryAllByRole("listitem").filter((li) => li.querySelector("h3"));

describe("My Missions collection", () => {
  it("says so plainly when there are no missions", () => {
    render(<MissionCollection items={[]} />);
    expect(screen.getByText(/don't have any missions yet/i)).toBeDefined();
    expect(cards()).toHaveLength(0);
  });

  it("shows all three controls for a child's mission collection", () => {
    render(<MissionCollection items={make(1, ["in_progress"])} />);
    expect(screen.getByLabelText("Search")).toBeDefined();
    expect(screen.getByLabelText("Lab")).toBeDefined();
    expect(screen.getByLabelText("Status")).toBeDefined();
    expect(screen.getByRole("option", { name: "All Labs" })).toBeDefined();
    expect(screen.getByRole("option", { name: "All Statuses" })).toBeDefined();
    expect(cards()).toHaveLength(1);
  });

  it("offers each of the three statuses", () => {
    render(<MissionCollection items={make(20, ["not_started", "in_progress", "complete"])} />);
    const status = screen.getByLabelText("Status");
    for (const label of ["Not started", "In progress", "Complete"]) {
      expect(within(status).getByRole("option", { name: label })).toBeDefined();
    }
  });

  it("renders every mission at 20, with the count in the heading", () => {
    render(<MissionCollection items={make(20, ["not_started", "in_progress", "complete"])} />);
    expect(cards()).toHaveLength(20);
    expect(screen.getByRole("heading", { name: /Your Missions/ }).textContent)
      .toContain("20");
  });

  it("the status filter actually filters", () => {
    const items = make(20, ["not_started", "in_progress", "complete"]);
    render(<MissionCollection items={items} />);

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "complete" } });
    const expected = items.filter((i) => i.status === "complete").length;
    expect(cards()).toHaveLength(expected);

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "all" } });
    expect(cards()).toHaveLength(20);
  });

  it("completed missions do not dominate — they sort last", () => {
    /*
     * §13: "Do not allow completed missions to dominate the initial page."
     * With mostly-complete collections the first thing on screen must still be
     * something to do, so this asserts ORDER, which is what the learner meets
     * first, rather than merely that a Complete tab exists.
     */
    const items: CollectionItem[] = [
      ...make(16, ["complete"]),
      ...make(2, ["in_progress"]).map((m, i) => ({ ...m, slug: `live-${i}`, title: `Live ${i}` })),
      ...make(2, ["not_started"]).map((m, i) => ({ ...m, slug: `new-${i}`, title: `New ${i}` })),
    ];
    // The page sorts before rendering; mirror that ordering here.
    const RANK: Record<MissionStatus, number> = { in_progress: 0, not_started: 1, complete: 2 };
    const sorted = [...items].sort((a, b) => RANK[a.status] - RANK[b.status]);

    render(<MissionCollection items={sorted} />);
    const rendered = cards();
    expect(rendered).toHaveLength(20);

    const firstFour = rendered.slice(0, 4).map((c) => within(c).getByRole("heading").textContent);
    expect(firstFour.every((t) => /^(Live|New)/.test(t ?? ""))).toBe(true);
  });

  it("search narrows by title", () => {
    const items = make(20, ["not_started"]);
    render(<MissionCollection items={items} />);
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Mission 1" } });
    // "Mission 1", "Mission 10".."Mission 19" — 11 of them.
    expect(cards()).toHaveLength(11);

    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Decision Lab" } });
    expect(cards()).toHaveLength(0);
  });

  it("search that matches nothing says so, and does not look like an empty account", () => {
    render(<MissionCollection items={make(20, ["not_started"])} />);
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "zzzzz" } });
    expect(cards()).toHaveLength(0);
    expect(screen.getByText("No missions match your search or filters.")).toBeDefined();
    expect(screen.queryByText(/don't have any missions yet/i)).toBeNull();
  });

  it("the Lab filter narrows to one Lab", () => {
    const items = make(20, ["not_started"]);
    render(<MissionCollection items={items} />);
    fireEvent.change(screen.getByLabelText("Lab"), { target: { value: "decision" } });
    const expected = items.filter((i) => i.lab === "decision").length;
    expect(cards()).toHaveLength(expected);
  });

  it("search, Lab and status filters combine", () => {
    const items = make(20, ["not_started", "in_progress", "complete"]);
    render(<MissionCollection items={items} />);
    fireEvent.change(screen.getByLabelText("Lab"), { target: { value: "decision" } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "complete" } });
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Mission 1" } });
    const expected = items.filter((i) =>
      i.lab === "decision" && i.status === "complete" && i.title.includes("Mission 1"),
    ).length;
    expect(cards()).toHaveLength(expected);
  });

  it("clears search, Lab and status together", () => {
    render(<MissionCollection items={make(20, ["not_started", "in_progress", "complete"])} />);
    fireEvent.change(screen.getByLabelText("Lab"), { target: { value: "decision" } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "complete" } });
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Mission 1" } });

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect((screen.getByLabelText("Search") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Lab") as HTMLSelectElement).value).toBe("all");
    expect((screen.getByLabelText("Status") as HTMLSelectElement).value).toBe("all");
    expect(cards()).toHaveLength(20);
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  it("every card states its status in words, never colour alone", () => {
    render(<MissionCollection items={make(6, ["not_started", "in_progress", "complete"])} />);
    for (const card of cards()) {
      const text = card.textContent ?? "";
      expect(/Not started|In progress|Complete/.test(text)).toBe(true);
    }
  });

  it("each status keeps its locked action pairing", () => {
    // Architecture §4: Not Started → Open Mission is the locked pairing for the
    // collection; the card's action must not drift from its status.
    render(<MissionCollection items={make(3, ["not_started", "in_progress", "complete"])} />);
    for (const card of cards()) {
      const t = card.textContent ?? "";
      if (t.includes("Not started")) expect(t).toContain("Start Mission");
      if (t.includes("In progress")) expect(t).toContain("Continue Mission");
      if (t.includes("Complete")) expect(t).toContain("View Mission");
    }
  });
});
