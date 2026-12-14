import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DiscoveryLabPlayer from "@/features/discovery-lab/components/DiscoveryLabPlayer";
import { activities } from "@/features/discovery-lab/content/activities";

describe("DiscoveryLabPlayer tabs", () => {
  it("previews on hover, locks on click with a badge, and unlocks on a second click", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.getByRole("tabpanel")).toBeVisible();
    expect(screen.getByRole("radio", { name: "Circle" })).toBeVisible();
    const form = document.querySelector("form")!;
    expect(form).toHaveAttribute("aria-describedby", "discover-instruction");
    expect(document.getElementById("discover-instruction")).not.toBeNull();

    await user.hover(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.queryByRole("radio", { name: "Circle" })).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    const lockedTab = screen.getByRole("tab", { name: /Number steps/i });
    expect(lockedTab).toHaveAttribute("data-locked", "true");
    expect(screen.getByText("Locked")).toBeVisible();

    await user.hover(screen.getByRole("tab", { name: /Apple sorter/i }));
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "false");
    await user.hover(screen.getByRole("tab", { name: /Apple sorter/i }));
    expect(screen.getByRole("checkbox", { name: "Large red apple" })).toBeVisible();
  });

  it("ignores touch pointer enter and locks on tap click", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Apple sorter/i }), { pointerType: "touch" });
    expect(screen.getByRole("radio", { name: "Circle" })).toBeVisible();

    await user.click(screen.getByRole("tab", { name: /Apple sorter/i }));
    expect(screen.getByRole("checkbox", { name: "Large red apple" })).toBeVisible();
    expect(screen.getByText("Locked")).toBeVisible();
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
