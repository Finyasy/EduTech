import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DiscoveryLabPlayer from "@/features/discovery-lab/components/DiscoveryLabPlayer";
import { activities } from "@/features/discovery-lab/content/activities";

describe("DiscoveryLabPlayer tabs", () => {
  it("shows a placeholder by default and loads an activity only on click", async () => {
    const user = userEvent.setup();
    const { container } = render(<DiscoveryLabPlayer activities={activities} />);

    const panel = screen.getByRole("tabpanel");
    expect(panel).toBeVisible();
    expect(within(panel).getByText("Pick an activity above to try it.")).toBeVisible();
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Pick an activity above to try it.");
    expect(document.querySelector("form")).toBeNull();
    expect(screen.queryByRole("radio", { name: "Circle" })).toBeNull();
    for (const tab of screen.getAllByRole("tab")) expect(tab).toHaveAttribute("aria-selected", "false");

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    const lockedTab = screen.getByRole("tab", { name: /Number steps/i });
    expect(lockedTab).toHaveAttribute("data-locked", "true");
    expect(lockedTab).toHaveAttribute("aria-selected", "true");
    expect(within(lockedTab).getByText("Locked")).toBeVisible();
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Number steps is locked. Click its card again to browse the others.");
    const form = document.querySelector("form")!;
    expect(form).toHaveAttribute("aria-describedby", "explore-instruction");
    expect(document.getElementById("explore-instruction")).not.toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "false");
    expect(within(screen.getByRole("tabpanel")).getByText("Pick an activity above to try it.")).toBeVisible();
    expect(document.querySelector("form")).toBeNull();
    expect(screen.queryByRole("radio", { name: "10" })).toBeNull();
  });

  it("does not change the panel on hover, touch enter, or arrow-key focus", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.hover(screen.getByRole("tab", { name: /Apple sorter/i }));
    expect(within(screen.getByRole("tabpanel")).getByText("Pick an activity above to try it.")).toBeVisible();
    expect(document.querySelector("form")).toBeNull();

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Number machine/i }), { pointerType: "touch" });
    expect(document.querySelector("form")).toBeNull();

    const first = screen.getByRole("tab", { name: /Shape trail/i });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveFocus();
    expect(within(screen.getByRole("tabpanel")).getByText("Pick an activity above to try it.")).toBeVisible();
    expect(document.querySelector("form")).toBeNull();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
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
});
