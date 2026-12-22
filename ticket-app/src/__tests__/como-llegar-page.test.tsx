import { fireEvent, render, screen } from "@testing-library/react";
import ComoLlegarPage from "../app/como-llegar/page";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const post = {
  id: "1",
  authorName: "Juli",
  content: "Salgo de San José, tengo 2 lugares",
  phone: "2610000000",
  createdAt: "2026-12-22T12:00:00.000Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => [] }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ComoLlegarPage", () => {
  it("explains the address is shared after the comprobante is sent", async () => {
    render(<ComoLlegarPage />);

    expect(
      screen.getByText(/La dirección de esta casatomada se comparte/),
    ).toBeInTheDocument();
    await screen.findByText(/Todavía no hay publicaciones/);
  });

  it("goes back to the home page", async () => {
    render(<ComoLlegarPage />);

    fireEvent.click(screen.getByRole("button", { name: "Ir al inicio" }));

    expect(mockPush).toHaveBeenCalledWith("/");
    await screen.findByText(/Todavía no hay publicaciones/);
  });

  it("links to the whatsapp group", async () => {
    render(<ComoLlegarPage />);

    expect(screen.getByRole("link", { name: "grupo" })).toHaveAttribute(
      "href",
      expect.stringContaining("chat.whatsapp.com"),
    );
    await screen.findByText(/Todavía no hay publicaciones/);
  });

  it("publishes a ride and hides its phone until asked", async () => {
    render(<ComoLlegarPage />);
    await screen.findByText(/Todavía no hay publicaciones/);

    fireEvent.change(screen.getByPlaceholderText("Tu nombre"), {
      target: { value: post.authorName },
    });
    fireEvent.change(screen.getByPlaceholderText(/^Ej:/), {
      target: { value: post.content },
    });
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => post,
    } as Response);
    fireEvent.click(screen.getByRole("button", { name: "Publicar oferta" }));

    expect(await screen.findByText(post.authorName)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/ride-posts",
      expect.objectContaining({ method: "POST" }),
    );
    expect(screen.queryByText(/2610000000/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver número" }));
    expect(screen.getByText(/2610000000/)).toBeInTheDocument();
  });
});
