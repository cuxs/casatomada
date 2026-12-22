import { fireEvent, render, screen } from "@testing-library/react";
import EndEventCard from "../app/admin/_components/end-event-card";

const event = {
  id: "1",
  name: "navidat",
  date: "2026-12-24",
  active: true,
  ended: false,
  soldOut: false,
};

const ok = (data: unknown) => ({ ok: true, json: async () => data });

describe("EndEventCard sold out button", () => {
  it("marks the event as sold out and then offers to undo it", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(ok([event]))
      .mockResolvedValueOnce(ok({ ...event, soldOut: true }))
      .mockResolvedValueOnce(ok([{ ...event, soldOut: true }]));
    global.fetch = mockFetch;

    render(<EndEventCard />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Marcar como Sold Out" }),
    );

    expect(
      await screen.findByRole("button", { name: "Quitar Sold Out" }),
    ).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/events/1/sold-out",
      expect.objectContaining({ body: JSON.stringify({ soldOut: true }) }),
    );
  });
});
