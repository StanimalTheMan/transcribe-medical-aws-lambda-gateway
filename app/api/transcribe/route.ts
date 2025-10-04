export async function POST(req: Request) {
  const { s3Uri } = await req.json()

  const response = await fetch(
    "https://8erkn11uab.execute-api.us-east-1.amazonaws.com/prod/transcribe",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ s3Uri }),
    }
  )

  const data = await response.json()
  return new Response(JSON.stringify(data), { status: 200 })
}
