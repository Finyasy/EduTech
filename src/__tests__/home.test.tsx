import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import HomePage from "@/app/(public)/page";

it("offers a signed-out lab with tabbed playable activities and library, teacher and sign-in links", async () => {
  const user = userEvent.setup();
  const { container } = render(<HomePage />);
  expect(screen.getByRole("heading", { level: 1, name: "Small discoveries. Extraordinary possibilities." })).toBeVisible();
  expect(screen.getByRole("heading", { level: 2, name: "Discovery Lab" })).toBeVisible();
  const cta = screen.getByRole("link", { name: "Choose an activity" });
  expect(cta).toHaveAttribute("href", "#lab-preview");
  expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main");
  for (const id of ["pathways", "domains", "how-learning-happens", "lab-preview", "guidance", "invitation"]) {
    expect(document.getElementById(id)).not.toBeNull();
  }
  expect(document.getElementById("activities")).toBeNull();
  const pathwayLinks = within(document.getElementById("pathways")!).getAllByRole("link");
  expect(pathwayLinks).toHaveLength(4);
  expect(pathwayLinks.map(link => link.getAttribute("href"))).toEqual(["#discover", "#explore", "#build", "#create"]);

  const lab = document.getElementById("lab-preview")!;
  const tabs = within(lab).getAllByRole("tab");
  expect(tabs).toHaveLength(4);
  expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  expect(within(lab).getByRole("tabpanel")).toBeVisible();
  expect(within(lab).getByRole("radio", { name: "Circle" })).toBeVisible();

  await user.hover(screen.getByRole("tab", { name: /Number machine/i }));
  expect(within(lab).getByRole("radio", { name: "Add 3, then multiply by 2" })).toBeVisible();
  expect(screen.getByRole("tab", { name: /Number machine/i })).toHaveAttribute("aria-selected", "true");

  await user.click(screen.getByRole("tab", { name: /Number steps/i }));
  expect(within(screen.getByRole("tab", { name: /Number steps/i })).getByText("Locked")).toBeVisible();
  await user.hover(screen.getByRole("tab", { name: /Apple sorter/i }));
  expect(within(lab).getByRole("radio", { name: "10" })).toBeVisible();

  await user.click(screen.getByRole("tab", { name: /Number steps/i }));
  await user.hover(screen.getByRole("tab", { name: /Apple sorter/i }));
  expect(within(lab).getByRole("checkbox", { name: "Large red apple" })).toBeVisible();

  expect(within(document.getElementById("guidance")!).getByRole("link", { name: "Browse courses" })).toHaveAttribute("href", "/courses");
  const ids = [...container.querySelectorAll("[id]")].map(el => el.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(screen.getByRole("link", { name: "Course library" })).toHaveAttribute("href", "/courses");
  expect(screen.getByRole("link", { name: "For teachers" })).toHaveAttribute("href", "/teach");
  expect(screen.getByRole("link", { name: "For families" })).toHaveAttribute("href", "#guidance");
  expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
});
