"use client"

import { useState, useEffect } from "react"

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [jobName, setJobName] = useState("")
  const [status, setStatus] = useState("")
  const [transcriptUri, setTranscriptUri] = useState("")
  const [transcriptText, setTranscriptText] = useState("")

  const handleUpload = async () => {
    if (!file) return

    // 1. Ask backend for presigned URL + s3Uri
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: file.name, fileType: file.type }),
    })
    const { uploadUrl, s3Uri } = await res.json()

    // 2. Upload file directly to S3
    await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    })

    // 3. Call /transcribe
    const transcribeRes = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ s3Uri }),
    })
    const data = await transcribeRes.json()

    setJobName(data.jobName)
    setStatus("Job started: " + data.jobName)
  }
  useEffect(() => {
    if (!jobName) return

    const interval = setInterval(async () => {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobName }),
      })
      const data = await res.json()

      setStatus(data.TranscriptionJobStatus)

      if (data.TranscriptionJobStatus === "COMPLETED") {
        clearInterval(interval)

        // Fetch transcript JSON
        const res = await fetch("/api/fetchTranscript", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uri: data.Transcript.TranscriptFileUri }),
        })
        const transcriptJson = await res.json()
        console.log("TRANSCRIPT JSON:", transcriptJson)

        setTranscriptUri(data.Transcript.TranscriptFileUri)
        setTranscriptText(transcriptJson.results.transcripts[0].transcript)
      }
    }, 10000) // ch
    //
    return () => clearInterval(interval)
  }, [jobName])

  return (
    <main style={{ padding: 20 }}>
      <h1>Medical Transcription Demo</h1>
      <input
        type="file"
        accept="audio/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />
      <button onClick={handleUpload}>Upload & Start Transcription</button>
      <p>{status}</p>
      {jobName && <p>Job ID: {jobName}</p>}

      {transcriptText && (
        <div>
          <h2>Transcript</h2>
          <pre>{transcriptText}</pre>
          <p>
            Full JSON:{" "}
            <a href={transcriptUri} target="_blank">
              {transcriptUri}
            </a>
          </p>
        </div>
      )}
    </main>
  )
}
