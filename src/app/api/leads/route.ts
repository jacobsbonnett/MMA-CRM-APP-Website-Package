import { NextResponse } from "next/server";
import { validateLead } from "@/lib/leads";
import { deliverLead } from "@/lib/lead-delivery";
import { isAllowedOrigin } from "@/lib/request-origin";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !isAllowedOrigin(
      origin,
      request.url,
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.NODE_ENV === "development",
    )
  )
    return NextResponse.json(
      { message: "Please reload the form and try again." },
      { status: 403 },
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return NextResponse.json(
      { message: "Unsupported request format." },
      { status: 415 },
    );
  if (Number(request.headers.get("content-length") || 0) > 16000)
    return NextResponse.json(
      { message: "The inquiry is too long." },
      { status: 413 },
    );
  const reader = request.body?.getReader();
  if (!reader)
    return NextResponse.json(
      { message: "No inquiry received." },
      { status: 400 },
    );
  let size = 0;
  let text = "";
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16000) {
      await reader.cancel();
      return NextResponse.json(
        { message: "The inquiry is too long." },
        { status: 413 },
      );
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return NextResponse.json(
      { message: "Invalid inquiry format." },
      { status: 400 },
    );
  }
  const { data, errors } = validateLead(input);
  if (data.website)
    return NextResponse.json(
      { message: "The inquiry could not be accepted." },
      { status: 400 },
    );
  if (Object.keys(errors).length)
    return NextResponse.json(
      { message: "Please check the highlighted fields.", errors },
      { status: 422 },
    );
  try {
    const mode = await deliverLead(data);
    return NextResponse.json(
      {
        ok: true,
        mode,
        message:
          mode === "local"
            ? "Saved on this computer for development review. No email was sent to the academy."
            : "Your inquiry has been received. We’ll use your selected contact method to discuss training.",
      },
      { status: 201 },
    );
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    return NextResponse.json(
      {
        message:
          code === "UNCONFIGURED"
            ? "Online inquiries are not open yet. Your information has not been sent."
            : code === "RATE_LIMIT"
              ? "An inquiry was recently received. Please wait before trying again."
              : "Your inquiry could not be saved. Please try again later.",
      },
      { status: code === "RATE_LIMIT" ? 429 : 503 },
    );
  }
}
