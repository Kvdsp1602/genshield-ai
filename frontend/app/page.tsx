"use client"

import { useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"

export default function Home() {
  const [logs, setLogs] = useState<any[]>([])
  const [results, setResults] = useState<any>({})

  useEffect(() => {
    fetchLogs()
  }, [])

  async function fetchLogs() {
    const { data } = await supabase.from("logs").select("*")
    setLogs(data || [])

    for (const log of data || []) {
      try {
        const res = await fetch("http://127.0.0.1:8000/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            failed_attempts: log.failed_attempts,
            location: log.location
          })
        })

        const result = await res.json()
        console.log("ML RESULT:", result)

        setResults((prev: any) => ({
          ...prev,
          [log.id]: result
        }))
      } catch (err) {
        console.error("ML fetch error:", err)
      }
    }
  }

  function getColor(risk: string) {
    if (risk === "HIGH") return "red"
    if (risk === "MEDIUM") return "orange"
    return "green"
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>GENSHIELD AI Dashboard</h1>

      {logs.map((log) => {
        const res = results[log.id]

        return (
          <div key={log.id}>
            <p>
              {log.action} | {log.location} | Failed: {log.failed_attempts}

              {res ? (
                <span style={{ color: getColor(res.risk), marginLeft: "10px" }}>
                  → {res.risk} ({res.attack})
                </span>
              ) : (
                <span style={{ marginLeft: "10px" }}>
                  ⏳ Analyzing...
                </span>
              )}
            </p>
          </div>
        )
      })}
    </div>
  )
}