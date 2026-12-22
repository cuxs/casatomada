import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { POST } from "../app/api/events/[id]/sold-out/route";

vi.mock("@/lib/prisma", () => ({
  prisma: { event: { findUnique: vi.fn(), update: vi.fn() } },
}));

function post(body: unknown) {
  return POST(
    new NextRequest("http://localhost:3000/api/events/event-1/sold-out", {
      method: "POST",
      body: JSON.stringify(body),
    }),
    { params: { id: "event-1" } },
  );
}

describe("POST /api/events/[id]/sold-out", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.USER;
    delete process.env.PASSWORD;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("requires admin auth when configured", async () => {
    process.env.USER = "admin";
    process.env.PASSWORD = "secret";

    expect((await post({ soldOut: true })).status).toBe(401);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it("rejects a non-boolean value", async () => {
    expect((await post({ soldOut: "yes" })).status).toBe(400);
  });

  it("returns 404 when the event doesn't exist", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce(null);
    expect((await post({ soldOut: true })).status).toBe(404);
  });

  it("rejects an ended event", async () => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce({
      id: "event-1",
      ended: true,
    } as any);
    expect((await post({ soldOut: true })).status).toBe(400);
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it.each([true, false])("sets soldOut to %s", async (soldOut) => {
    vi.mocked(prisma.event.findUnique).mockResolvedValueOnce({
      id: "event-1",
      ended: false,
    } as any);
    vi.mocked(prisma.event.update).mockResolvedValueOnce({ soldOut } as any);

    expect((await post({ soldOut })).status).toBe(200);
    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: "event-1" },
      data: { soldOut },
    });
  });
});
