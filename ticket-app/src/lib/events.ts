import { prisma } from "@/lib/prisma";

export function listEvents() {
  return prisma.event.findMany({ orderBy: { date: "desc" } });
}

export function getActiveEvent() {
  return prisma.event.findFirst({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
}

// Whether the public landing should show "sold out". Falls back to the most
// recent event when none is active, so ending a sold-out event doesn't bring
// the payment instructions back. A DB failure must not take the landing down.
export async function isLandingSoldOut(): Promise<boolean> {
  try {
    const event = await prisma.event.findFirst({
      orderBy: [{ active: "desc" }, { createdAt: "desc" }],
      select: { soldOut: true },
    });
    return event?.soldOut ?? false;
  } catch (error) {
    console.error("No se pudo leer el estado sold out", error);
    return false;
  }
}

export async function resolveEventId(
  explicitId: string | null | undefined,
): Promise<string | null> {
  if (explicitId) return explicitId;
  const active = await getActiveEvent();
  return active?.id ?? null;
}
