export async function GET(
  request: Request,
  _context: { params: Promise<{ slug: string; year: string }> },
) {
  return Response.redirect(new URL("/hoshu-og.svg", request.url), 308);
}
