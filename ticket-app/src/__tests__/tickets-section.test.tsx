import { fireEvent, render, screen } from "@testing-library/react";
import { getEventConfig } from "@/config";
import { ADMIN_ONLY_PRICES } from "@/lib/pricing";
import EntradasSection from "../app/sections/tickets-section";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const eventConfig = getEventConfig();

const noop = vi.fn();

function renderEntradas({
  countdown = null,
  saleClosed = false,
}: {
  countdown?: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null;
  saleClosed?: boolean;
}) {
  render(
    <EntradasSection
      eventConfig={eventConfig}
      countdown={countdown}
      saleClosed={saleClosed}
      aliasCopied={false}
      phoneCopied={false}
      onCopyAlias={noop}
      onCopyPhone={noop}
      onBack={noop}
    />,
  );
}

describe("EntradasSection price options", () => {
  it("shows every option as a button", () => {
    renderEntradas({});

    expect(document.querySelectorAll("p.line-through")).toHaveLength(0);
    for (const name of [
      /^cineclub \$5\.000$/,
      /^rizoma \$8\.000$/,
      /^cineclub \+ rizoma \$10\.000$/,
    ]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    expect(screen.getByText(eventConfig.alias)).toBeInTheDocument();
  });

  it("never shows admin-only discount prices on the landing page", () => {
    renderEntradas({});

    for (const p of ADMIN_ONLY_PRICES) {
      const formatted = `$${p.toLocaleString("es-AR")}`;
      expect(document.body.textContent).not.toContain(formatted);
    }
  });

  it("asks for the ticket value until an option is chosen", () => {
    renderEntradas({});

    expect(
      screen.getByText(/Enviá el valor de tu entrada a este alias/),
    ).toBeInTheDocument();
  });

  it("shows the chosen option's price in the payment instructions", () => {
    renderEntradas({});

    fireEvent.click(
      screen.getByRole("button", { name: /^rizoma \$8\.000$/ }),
    );

    expect(screen.getByText(/1\. Enviá/)).toHaveTextContent(
      "1. Enviá $8.000 a este alias",
    );
  });

  it("counts down to the end of the preventa", () => {
    renderEntradas({
      countdown: { days: 1, hours: 2, minutes: 3, seconds: 4 },
    });

    expect(screen.getByText("la preventa termina en:")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
  });

  it("shows taquilla and hides payment instructions once the sale is closed", () => {
    renderEntradas({ saleClosed: true });

    expect(
      screen.getByRole("button", { name: /^taquilla$/ }),
    ).toBeInTheDocument();
    for (const text of [
      "cineclub $5.000",
      "rizoma $8.000",
      "cineclub + rizoma $10.000",
    ]) {
      expect(screen.getByText(text)).toHaveClass("line-through");
    }
    expect(screen.queryByText(eventConfig.alias)).not.toBeInTheDocument();
  });
});
