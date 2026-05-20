export async function POST(req: Request) {
  const body = await req.json();
  const { name, email, message } = body;
  console.log("[/api/contact] Demo submission from:", email);

  if (!name || !email || !message) {
    return Response.json({ error: "Name, email and message are required." }, { status: 400 });
  }

  // Demo mode — simulate network latency, no email is sent
  await new Promise((r) => setTimeout(r, 800));
  console.log("[/api/contact] Demo: would have emailed the developer", body);
  return Response.json({ success: true });
}
