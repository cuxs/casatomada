import { type NextRequest, NextResponse } from "next/server";
import { checkApiAuth } from "@/lib/basic-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// POST /api/events/[id]/sold-out — shows or hides "sold out" (and with it the
// payment instructions) on the landing. Doesn't affect sales from the admin.
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const authResponse = checkApiAuth(request);
  if (authResponse) return authResponse;

  const body = await request.json().catch(() => null);
  const soldOut = body?.soldOut;

  if (typeof soldOut !== "boolean") {
    return NextResponse.json(
      { error: "El valor de soldOut no es válido" },
      { status: 400 },
    );
  }

  const event = await prisma.event.findUnique({ where: { id: params.id } });

  if (!event) {
    return NextResponse.json(
      { error: "Evento no encontrado" },
      { status: 404 },
    );
  }

  if (event.ended) {
    return NextResponse.json(
      { error: "Este evento ya finalizó" },
      { status: 400 },
    );
  }

  const updatedEvent = await prisma.event.update({
    where: { id: event.id },
    data: { soldOut },
  });

  return NextResponse.json(updatedEvent);
}
