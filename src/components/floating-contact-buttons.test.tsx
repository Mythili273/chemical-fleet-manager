import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CONTACT_TEL_URL, FloatingContactButtons, WHATSAPP_URL } from "./floating-contact-buttons";

describe("FloatingContactButtons", () => {
  it("renders WhatsApp above Contact Us fixed at the bottom-right corner", () => {
    render(<FloatingContactButtons />);

    const container = screen.getByLabelText("Quick contact actions");
    expect(container.className).toContain("fixed");
    expect(container.className).toContain("bottom-4");
    expect(container.className).toContain("right-4");
    expect(container.className).toContain("flex-col");

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAccessibleName("Chat on WhatsApp");
    expect(links[1]).toHaveAccessibleName("Call Contact Us");
  });

  it("configures WhatsApp link with +917339365686, new tab, and pre-filled message", () => {
    render(<FloatingContactButtons />);

    const whatsappLink = screen.getByRole("link", { name: "Chat on WhatsApp" });
    expect(whatsappLink).toHaveAttribute("href", WHATSAPP_URL);
    expect(whatsappLink.getAttribute("href")).toContain("https://wa.me/917339365686?text=");
    expect(decodeURIComponent(whatsappLink.getAttribute("href") ?? "")).toContain(
      "Hello! I am interested in your transport services.",
    );
    expect(whatsappLink).toHaveAttribute("target", "_blank");
    expect(whatsappLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("configures Contact Us link with tel:+917339365686", () => {
    render(<FloatingContactButtons />);

    const contactLink = screen.getByRole("link", { name: "Call Contact Us" });
    expect(contactLink).toHaveAttribute("href", CONTACT_TEL_URL);
    expect(contactLink).toHaveAttribute("href", "tel:+917339365686");
  });
});
