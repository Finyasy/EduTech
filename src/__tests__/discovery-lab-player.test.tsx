import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import DiscoveryLabPlayer from "@/features/discovery-lab/components/DiscoveryLabPlayer";
import { activities } from "@/features/discovery-lab/content/activities";
import { GuardrailProfileSchema } from "@/features/discovery-lab/guardrails/schema";

function playerZone() {
  return screen.getByRole("tablist").parentElement!;
}

function leaveZone() {
  const zone = playerZone();
  fireEvent.pointerLeave(zone, { pointerType: "mouse" });
  fireEvent.pointerOut(zone, { pointerType: "mouse" });
}

describe("DiscoveryLabPlayer tabs", () => {
  afterEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders no panel when idle and previews on mouse enter", async () => {
    const { container } = render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText(/Pick an activity above/)).toBeNull();
    expect(container.querySelector("[aria-live]")).toHaveTextContent("");

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Number steps/i }), { pointerType: "mouse" });
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("aria-selected", "true");
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Previewing Number steps. Click to keep it.");
    const form = document.querySelector("form")!;
    expect(form).toHaveAttribute("aria-describedby", "explore-instruction");
    expect(document.getElementById("explore-instruction")).not.toBeNull();

    leaveZone();
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio", { name: "10" })).toBeNull();
  });

  it("locks on click, persists after leaving, and hides on second click", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Number steps/i }), { pointerType: "mouse" });
    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    const lockedTab = screen.getByRole("tab", { name: /Number steps/i });
    expect(lockedTab).toHaveAttribute("data-locked", "true");
    expect(within(lockedTab).getByText("Locked")).toBeVisible();

    leaveZone();
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Apple sorter/i }), { pointerType: "mouse" });
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.queryByRole("checkbox", { name: "Large red apple" })).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("ignores touch enter, moves focus with arrows, and locks with Enter", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Apple sorter/i }), { pointerType: "touch" });
    expect(screen.queryByRole("tabpanel")).toBeNull();

    const first = screen.getByRole("tab", { name: /Shape trail/i });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveFocus();
    expect(screen.queryByRole("tabpanel")).toBeNull();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "true");
  });

  it("keeps the lock and activity when the form is reset", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    await user.click(screen.getByRole("radio", { name: "10" }));
    await user.click(screen.getByRole("button", { name: "Start again" }));

    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "true");
    expect(screen.getByRole("radio", { name: "10" })).not.toBeChecked();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("shows and locks the hashed activity on mount", () => {
    window.history.pushState({}, "", "/#build");
    render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.getByRole("radio", { name: "Add 3, then multiply by 2" })).toBeVisible();
    const tab = screen.getByRole("tab", { name: /Number machine/i });
    expect(tab).toHaveAttribute("data-locked", "true");
    expect(within(tab).getByText("Locked")).toBeVisible();
  });

  it("renders only the tabs a guardrail profile allows", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ allowedActivityKinds: ["explore"] });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    expect(screen.getAllByRole("tab")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: /Number steps/i })).toBeVisible();
    expect(screen.queryByRole("tab", { name: /Shape trail/i })).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
  });

  it("hides the hint button when hintPolicy is off", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ hintPolicy: "off" });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.queryByRole("button", { name: "Need a hint?" })).toBeNull();
  });

  it("shows the hint button only after an attempt when hintPolicy is on-request", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ hintPolicy: "on-request" });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.queryByRole("button", { name: "Need a hint?" })).toBeNull();

    await user.click(screen.getByRole("radio", { name: "Square" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("button", { name: "Need a hint?" })).toBeVisible();
  });
});
