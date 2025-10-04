import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const s3 = new S3Client({ region: "us-east-1" })
const BUCKET = "transcribe-medical-demo-kinori"

export async function POST(req: Request) {
  const { fileName, fileType } = await req.json()

  // Uploads go to "my-input-files/"
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: `my-input-files/${fileName}`,
    ContentType: fileType,
  })

  const url = await getSignedUrl(s3, command, {
    expiresIn: 300, // 30 days
  })

  return new Response(
    JSON.stringify({
      uploadUrl: url,
      s3Uri: `s3://${BUCKET}/my-input-files/${fileName}`,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  )
}
