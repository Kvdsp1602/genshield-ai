"use client"

import { useEffect, useState } from "react"
import { Cell, Legend, Pie, PieChart, Tooltip } from "recharts"
import { supabase } from "../lib/supabaseClient"

export default function Home() {
  const [logs, setLogs] = useState<any[]>([])
  const [results, setResults] = useState<any>({})
  const [playbooks, setPlaybooks] = useState<any>({})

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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            failed_attempts: log.failed_attempts,
            location: log.location
          })
        })

        const result = await res.json()

        setResults((prev: any) => ({
          ...prev,
          [log.id]: result
        }))
      } catch (err) {
        console.error("ML fetch error:", err)
      }
    }
  }

  async function generatePlaybook(logId: any, attack: string) {
    const res = await fetch("http://127.0.0.1:8000/generate-playbook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ attack })
    })

    const data = await res.json()

    setPlaybooks((prev: any) => ({
      ...prev,
      [logId]: data.playbook
    }))
  }

  function getColor(risk: string) {
    if (risk === "HIGH") return "red"
    if (risk === "MEDIUM") return "orange"
    return "green"
  }

  const chartData = [
    {
      name: "High",
      value: logs.filter(l => results[l.id]?.risk === "HIGH").length
    },
    {
      name: "Medium",
      value: logs.filter(l => results[l.id]?.risk === "MEDIUM").length
    },
    {
      name: "Low",
      value: logs.filter(l => results[l.id]?.risk === "LOW").length
    }
  ]

  const COLORS = ["red", "orange", "green"]

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      
      {/* Title */}
      <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>
        🛡️ GENSHIELD AI – Cyber Threat Dashboard
      </h1>

      {/* Summary */}
      <div style={{ margin: "20px 0", fontSize: "18px" }}>
        🔴 High: {chartData[0].value} |
        🟠 Medium: {chartData[1].value} |
        🟢 Low: {chartData[2].value}
      </div>

      {/* Graph */}
      <div style={{ marginBottom: "30px" }}>
        <PieChart width={300} height={300}>
          <Pie data={chartData} dataKey="value" outerRadius={100} label>
            {chartData.map((entry, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </div>

      {/* Logs */}
      {logs.map((log) => {
        const res = results[log.id]
        const playbook = playbooks[log.id]

        return (
          <div
            key={log.id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginTop: "15px",
              borderRadius: "10px",
              boxShadow: "0px 2px 8px rgba(0,0,0,0.1)"
            }}
          >
            <p><b>{log.action}</b> | {log.location} | Failed: {log.failed_attempts}</p>

            {res && (
              <p style={{ color: getColor(res.risk), fontWeight: "bold" }}>
                {res.risk} ({res.attack})
              </p>
            )}

            {res?.risk === "HIGH" && (
              <button
                onClick={() => generatePlaybook(log.id, res.attack)}
                style={{
                  marginTop: "10px",
                  padding: "6px 12px",
                  cursor: "pointer"
                }}
              >
                Generate AI Playbook
              </button>
            )}

            {/* ✅ FIXED PLAYBOOK DISPLAY */}
            {playbook && (
              <div
                style={{
                  backgroundColor: "#0d1117",
                  color: "#39ff14",
                  padding: "12px",
                  marginTop: "10px",
                  borderRadius: "8px",
                  whiteSpace: "pre-line",
                  fontFamily: "monospace",
                  border: "1px solid #333"
                }}
              >
                {playbook}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}