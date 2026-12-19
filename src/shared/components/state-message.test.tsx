import { render, screen } from "@testing-library/react";
import { AlertCircle, SearchX } from "lucide-react";
import { describe, expect, it } from "vitest";
import { StateMessage } from "./state-message";

describe("StateMessage", () => {
  it("bo'sh holatda sarlavha, matn va amal tugmasini chiqaradi", () => {
    render(
      <StateMessage
        variant="empty"
        icon={SearchX}
        title="Hech narsa yo'q"
        description="Filtrlarni o'zgartiring"
        action={<button type="button">Tozalash</button>}
      />,
    );

    expect(screen.getByRole("heading", { name: "Hech narsa yo'q" })).toBeInTheDocument();
    expect(screen.getByText("Filtrlarni o'zgartiring")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tozalash" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("xato holatida alert roli bilan chiqadi", () => {
    render(<StateMessage variant="error" icon={AlertCircle} description="Server xatosi" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Server xatosi");
  });
});
