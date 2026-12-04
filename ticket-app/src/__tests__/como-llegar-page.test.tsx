import { fireEvent, render, screen } from "@testing-library/react";
import ComoLlegarPage from "../app/como-llegar/page";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ComoLlegarPage", () => {
  it("explains the address is shared after the comprobante is sent", () => {
    render(<ComoLlegarPage />);

    expect(
      screen.getByText(/La dirección de esta casatomada se comparte/),
    ).toBeInTheDocument();
  });

  it("goes back to the home page", () => {
    render(<ComoLlegarPage />);

    fireEvent.click(screen.getByRole("button", { name: /volver al inicio/ }));

    expect(mockPush).toHaveBeenCalledWith("/");
  });
});
