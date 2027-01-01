// @vitest-environment jsdom
import React from "react";
import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Contact } from "../src/components/Contact";
it("labels required fields and provides the email fallback", () => {
  render(<Contact email="test@example.org" />);
  expect(screen.getByLabelText("Message").hasAttribute("required")).toBe(true);
  expect(screen.getByRole("button").textContent).toContain("Open email draft");
});
