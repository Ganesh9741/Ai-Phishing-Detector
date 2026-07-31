"use client";
import jsPDF from "jspdf";
import { useState, useEffect } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  FaShieldAlt,
  FaSearch,
  FaFilePdf,
  FaChartPie,
  FaLink,
} from "react-icons/fa";

function riskColor(risk: number) {
  if (risk < 40) return "bg-green-500";
  if (risk < 70) return "bg-yellow-500";
  return "bg-red-600";
}

type ScanResult = {
  prediction: string;
  confidence: number;
  risk: number;
  reasons: string[];
  keywords: string[];
  urls: string[];
};

type HistoryItem = {
  prediction: string;
  confidence: number;
  risk: number;
  time: string;
};

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState<ScanResult | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  useEffect(() => {
  const saved = localStorage.getItem("scanHistory");

  if (saved) {
    setHistory(JSON.parse(saved));
  }
}, []);

  async function scan() {
    if (!text.trim()) {
      alert("Please enter an email.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/predict",
        {
          text,
        }
      );

      setResult(res.data);
const newHistory = [
  {
    prediction: res.data.prediction,
    confidence: res.data.confidence,
    risk: res.data.risk,
    time: new Date().toLocaleString(),
  },
  ...history,
];

setHistory(newHistory);

localStorage.setItem(
  "scanHistory",
  JSON.stringify(newHistory)
);
    } catch (err) {
      alert("Backend is not running!");
    }

    setLoading(false);
  }
  function downloadPDF() {
  if (!result) return;

  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text("AI Phishing Detector Report", 20, 20);

  doc.setFontSize(12);

  doc.text(`Prediction: ${result.prediction}`, 20, 40);
  doc.text(`Confidence: ${result.confidence}%`, 20, 50);
  doc.text(`Risk Score: ${result.risk}%`, 20, 60);

  doc.text("Reasons:", 20, 80);

  let y = 90;

  result.reasons.forEach((reason: string) => {
    doc.text("- " + reason, 25, y);
    y += 10;
  });

  y += 10;
  doc.text("Keywords:", 20, y);

  y += 10;
  doc.text(result.keywords.join(", "), 25, y);

  y += 20;
  doc.text("URLs:", 20, y);

  y += 10;

  if (result.urls.length === 0) {
    doc.text("No URLs Found", 25, y);
  } else {
    result.urls.forEach((url: string) => {
      doc.text(url, 25, y);
      y += 10;
    });
  }

  doc.save("AI_Phishing_Report.pdf");
}
const chartData = result
  ? [
      {
        name: "Phishing Risk",
        value: result.risk,
      },
      {
        name: "Safe",
        value: 100 - result.risk,
      },
    ]
  : [];

  return (
  <main className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-blue-950 flex justify-center p-10">

    <div className="w-full max-w-5xl">

      <div className="text-center mb-10">

  <FaShieldAlt
    className="mx-auto text-blue-500 mb-4"
    size={60}
  />

  <h1 className="text-5xl font-extrabold text-white">
    AI Phishing Detector
  </h1>

  <p className="text-gray-400 mt-3 text-lg">
    Detect phishing emails using Machine Learning & NLP
  </p>

</div>

<div
  className="
    bg-white/10
    backdrop-blur-lg
    border border-white/10
    rounded-2xl
    p-8
    shadow-2xl
  "
>
        <textarea
  value={text}
  onChange={(e) => setText(e.target.value)}
  placeholder="Paste suspicious email here..."
  className="w-full h-56 rounded-xl bg-slate-900/70 border border-gray-700 text-white p-5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition"
/>

        <div className="mt-6 flex gap-4">

  <button
    onClick={scan}
    disabled={loading}
    className="flex-1 bg-blue-600 hover:bg-blue-700 py-4 rounded-lg text-white text-lg font-bold"
  >
    {loading ? "Scanning..." : "Scan Email"}
  </button>

  {result && (
    <button
      onClick={downloadPDF}
      className="bg-green-600 hover:bg-green-700 px-6 rounded-lg text-white font-bold"
    >
      📄 Download PDF
    </button>
  )}

</div>

      </div>

      {result && (

        <div className="mt-8">

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">

            <div className="bg-gray-800 rounded-lg p-6 text-center">

              <h3 className="text-gray-400">
                Prediction
              </h3>

              <p className="text-2xl font-bold text-white mt-2">
                {result.prediction}
              </p>

            </div>

            <div className="bg-gray-800 rounded-lg p-6 text-center">

              <h3 className="text-gray-400">
                Confidence
              </h3>

              <p className="text-2xl font-bold text-green-400 mt-2">
                {result.confidence}%
              </p>

            </div>

            <div className="bg-gray-800 rounded-lg p-6 text-center">

              <h3 className="text-gray-400">
                Risk
              </h3>

              <p className="text-2xl font-bold text-red-400 mt-2">
                {result.risk}%
              </p>

            </div>

            <div className="bg-gray-800 rounded-lg p-6 text-center">

              <h3 className="text-gray-400">
                URLs
              </h3>

              <p className="text-2xl font-bold text-blue-400 mt-2">
                {result.urls.length}
              </p>

            </div>

          </div>

          <div className="bg-gray-800 rounded-lg p-6 mt-8">

            <h2 className="text-white text-xl font-bold mb-4">
              Risk Meter
            </h2>

            <div className="w-full bg-gray-700 rounded-full h-7">

              <div
                className={`${riskColor(result.risk)} h-7 rounded-full transition-all duration-700`}
                style={{ width: `${result.risk}%` }}
              />

            </div>

            <p className="text-white mt-3 font-semibold">
              {result.risk}% Risk
            </p>

          </div>
          <div className="bg-gray-800 rounded-lg p-6 mt-8">
            <div className="bg-gray-800 rounded-lg p-6 mt-8">

  <h2 className="text-2xl font-bold text-white mb-6">
    📊 Risk Analysis
  </h2>

  <div style={{ width: "100%", height: 320 }}>

    <ResponsiveContainer>

      <PieChart>

        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          outerRadius={110}
          label
        >

          <Cell fill="#ef4444" />
          <Cell fill="#22c55e" />

        </Pie>

        <Tooltip />

        <Legend />

      </PieChart>

    </ResponsiveContainer>

  </div>

</div>

  <h2 className="text-2xl font-bold text-white">
    📄 Scan Details
  </h2>
  <div className="bg-gray-800 rounded-lg p-6 mt-8">

<h2 className="text-2xl font-bold text-white mb-6">
📜 Scan History
</h2>
<button
onClick={()=>{
setHistory([]);
localStorage.removeItem("scanHistory");
}}
className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg mb-5"
>

Clear History

</button>

{history.length === 0 ? (

<p className="text-gray-400">
No previous scans.
</p>

) : (

<div className="space-y-3">

{history.map((item,index)=>(

<div
key={index}
className="bg-gray-700 rounded-lg p-4 flex justify-between items-center"
>

<div>

<p className="text-white font-bold">
{item.prediction}
</p>

<p className="text-gray-400 text-sm">
{item.time}
</p>

</div>

<div className="text-right">

<p className="text-green-400">
Confidence: {item.confidence}%
</p>

<p className="text-red-400">
Risk: {item.risk}%
</p>

</div>

</div>

))}

</div>

)}

</div>

  <div className="mt-6">

    <h3 className="text-green-400 text-xl font-bold">
      Why was this detected?
    </h3>

    <ul className="list-disc ml-6 mt-3 text-white space-y-2">

      {result.reasons.map((reason, index) => (

        <li key={index}>
          {reason}
        </li>

      ))}

    </ul>

  </div>

  <div className="mt-8">

    <h3 className="text-yellow-400 text-xl font-bold">
      Detected Keywords
    </h3>

    <div className="flex flex-wrap gap-3 mt-4">

      {result.keywords.map((word, index) => (

        <span
          key={index}
          className="bg-red-600 px-4 py-2 rounded-full text-white font-semibold"
        >
          {word}
        </span>

      ))}

    </div>

  </div>

  <div className="mt-8">

    <h3 className="text-blue-400 text-xl font-bold">
      URLs Found
    </h3>

    {result.urls.length === 0 ? (

      <p className="text-gray-300 mt-3">
        No URLs detected.
      </p>

    ) : (

      <ul className="list-disc ml-6 mt-3 text-white space-y-2">

        {result.urls.map((url, index) => (

          <li key={index}>
            {url}
          </li>

        ))}

      </ul>

    )}

  </div>

</div>

        </div>

      )}

    </div>

  </main>
);
}