export async function POST(req: Request) {
  const { jobName } = await req.json()

  const response = await fetch(
    "https://8erkn11uab.execute-api.us-east-1.amazonaws.com/prod/status",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobName }),
    }
  )

  const data = await response.json()
  return new Response(JSON.stringify(data), { status: 200 })
}
