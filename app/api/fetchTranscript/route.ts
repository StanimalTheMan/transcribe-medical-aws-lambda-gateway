export async function POST(req: Request) {
  const { uri } = await req.json()

  // Fetch JSON from S3 with your server creds
  const response = await fetch(uri)
  const text = await response.text()

  try {
    const data = JSON.parse(text)
    return new Response(JSON.stringify(data), { status: 200 })
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON or access denied", raw: text }),
      { status: 500 }
    )
  }
}
