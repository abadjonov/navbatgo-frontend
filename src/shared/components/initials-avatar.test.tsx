import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InitialsAvatar } from "./initials-avatar";

describe("InitialsAvatar", () => {
  it("ikki so'zdan bosh harflarni oladi va aria-hidden bilan chiqaradi", () => {
    const { container } = render(<InitialsAvatar name="Barber Aziz" />);
    const avatar = container.firstElementChild;
    expect(avatar).toHaveTextContent("BA");
    expect(avatar).toHaveAttribute("aria-hidden", "true");
  });

  it("bitta so'zdan dastlabki ikki harfni oladi", () => {
    const { container } = render(<InitialsAvatar name="usta" />);
    expect(container.firstElementChild).toHaveTextContent("US");
  });

  it("bo'sh nom uchun '?' qaytaradi", () => {
    const { container } = render(<InitialsAvatar name="   " />);
    expect(container.firstElementChild).toHaveTextContent("?");
  });

  it("bir xil nom uchun barqaror fon rangini qo'llaydi", () => {
    const first = render(<InitialsAvatar name="Repetitor Malika" />);
    const second = render(<InitialsAvatar name="Repetitor Malika" />);
    expect(first.container.firstElementChild?.className).toBe(
      second.container.firstElementChild?.className,
    );
  });
});
