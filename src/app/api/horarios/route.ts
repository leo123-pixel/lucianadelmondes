import { type NextRequest, NextResponse } from "next/server";
import {
  AGENDA_UNAVAILABLE_MESSAGE,
  AgendaUnavailable,
  getFreeTimes,
} from "@/lib/booking/free-times";
import { serviceAgendaReader } from "@/lib/booking/repository";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Horários livres de um tipo (BK-02): `200 { days }` com só datas e instantes de início,
 * ou `503 { error }` quando a agenda não pôde ser lida. Nunca fica em cache.
 */
export async function GET(request: NextRequest) {
  const tipo = request.nextUrl.searchParams.get("tipo") ?? "";
  try {
    const { days } = await getFreeTimes(tipo, { reader: serviceAgendaReader() });
    return NextResponse.json({ days }, { headers: NO_STORE });
  } catch (error) {
    if (!(error instanceof AgendaUnavailable)) throw error;
    console.error("horarios: agenda indisponível", error.cause);
    return NextResponse.json(
      { error: AGENDA_UNAVAILABLE_MESSAGE },
      { status: 503, headers: NO_STORE },
    );
  }
}
