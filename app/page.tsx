"use client";

import { useState } from "react";

const ACCENT = "orange";

const SYSTEM_PROMPT = `You are an expert asteroid mining engineer and space resource economist. Generate comprehensive asteroid mining feasibility studies and resource estimates including: asteroid classification (C-type, S-type, M-type, cometary), resource composition analysis (water ice, platinum group metals, iron-nickel, silicates, organics), Ore grade and concentration factor estimates, extraction technology options (thermal extraction, mechanical mining, chemical leaching), processing facility design (beneficiation, refining), return logistics (propellant production, sample return, in-space manufacturing), mission architecture (rendezvous, anchoring, drilling, transport), economic viability analysis (NRE, operational costs, market price of commodities, ROI timeline), regulatory framework (Outer Space Treaty, space resource laws), risk assessment (microgravity operations, radiation, propulsion), and comparison with terrestrial mining and alternative space resources. Format output with markdown sections, economic tables, and timeline charts.`;

function buildUserPrompt(form: Record<string, string>): string {
  return `Generate a detailed asteroid mining feasibility study and resource estimate for:

**Target Asteroid:** ${form.asteroidName || "16 Psyche — M-type metallic asteroid"}
**Mission Type:** ${form.missionType || "Prospecting flyby + technology demonstration"}
**Asteroid Class:** ${form.asteroidClass || "M-type (metallic — iron-nickel, platinum group)"}
**Estimated Diameter (km):** ${form.diameter || "226"}
**Target Resource:** ${form.resource || "Platinum group metals (PGM) and iron-nickel alloy"}
**Estimated Resource Value ($/kg):** ${form.valuePerKg || "1,200,000"}
**Mission Duration (years):** ${form.duration || "8"}
**Technology Readiness:** ${form.trl || "TRL 4-5 — laboratory demonstration"}
**Funding Source:** ${form.funder || "Public-Private Partnership (NASA + commercial)"}
**Primary Product Market:** ${form.market || "Space-based manufacturing and Earth export"}`;
}

async function queryAI(form: Record<string, string>): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(form) },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    }),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No response generated.";
}

export default function AsteroidMiningPage() {
  const [form, setForm] = useState({
    asteroidName: "",
    missionType: "",
    asteroidClass: "",
    diameter: "",
    resource: "",
    valuePerKg: "",
    duration: "",
    trl: "",
    funder: "",
    market: "",
  });
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const result = await queryAI(form);
      setOutput(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition`;
  const labelClass = `block text-sm font-medium text-gray-300 mb-1`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">
            💎 <span className="text-orange-400">AI Asteroid Mining</span> Feasibility & Resource Estimate
          </h1>
          <p className="text-gray-400 text-sm">
            Generate comprehensive asteroid mining feasibility studies with resource composition analysis, economic models, and extraction technology assessments.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSubmit} className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-orange-300 mb-2">Mining Parameters</h2>
            <div>
              <label className={labelClass}>Target Asteroid</label>
              <input name="asteroidName" value={form.asteroidName} onChange={handleChange} placeholder="16 Psyche" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Mission Type</label>
              <select name="missionType" value={form.missionType} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Prospecting flyby">Prospecting flyby</option>
                <option value="Orbital survey">Orbital survey</option>
                <option value="Robotic sample return">Robotic sample return</option>
                <option value="Mining demonstration">Mining demonstration</option>
                <option value="Full-scale commercial extraction">Full-scale commercial extraction</option>
                <option value="In-situ resource utilization (ISRU)">ISRU processing</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Asteroid Class</label>
              <select name="asteroidClass" value={form.asteroidClass} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="C-type (carbonaceous — water, organics)">C-type (carbonaceous)</option>
                <option value="S-type (stony — silicates, iron)">S-type (stony)</option>
                <option value="M-type (metallic — iron-nickel, PGM)">M-type (metallic)</option>
                <option value="V-type (Vestoids — basalt)">V-type (Vestoids)</option>
                <option value="Cometary (volatile-rich)">Cometary</option>
                <option value="Unknown / Mixed">Unknown / Mixed</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Estimated Diameter (km)</label>
              <input name="diameter" type="text" value={form.diameter} onChange={handleChange} placeholder="226" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Target Resource</label>
              <input name="resource" value={form.resource} onChange={handleChange} placeholder="Platinum group metals" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Estimated Value ($/kg of ore)</label>
              <input name="valuePerKg" type="text" value={form.valuePerKg} onChange={handleChange} placeholder="1,200,000" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Mission Duration (years)</label>
              <input name="duration" type="text" value={form.duration} onChange={handleChange} placeholder="8" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Technology Readiness Level</label>
              <select name="trl" value={form.trl} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="TRL 1-3 — basic research">TRL 1-3 — basic research</option>
                <option value="TRL 4-5 — laboratory demo">TRL 4-5 — laboratory demo</option>
                <option value="TRL 6-7 — system prototype">TRL 6-7 — system prototype</option>
                <option value="TRL 8-9 — flight qualified">TRL 8-9 — flight qualified</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Funding Source</label>
              <select name="funder" value={form.funder} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Private commercial venture">Private commercial venture</option>
                <option value="Public-Private Partnership (NASA + commercial)">Public-Private Partnership</option>
                <option value="Government space agency (NASA/ESA)">Government space agency</option>
                <option value="International consortium">International consortium</option>
                <option value="Venture capital / startup">Venture capital / startup</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Primary Product Market</label>
              <input name="market" value={form.market} onChange={handleChange} placeholder="Space manufacturing / Earth export" className={inputClass} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-800 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              {loading ? "Analyzing Mining Feasibility..." : "Generate Feasibility Study"}
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </form>

          <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-orange-300 mb-4">Feasibility Study Output</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap overflow-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <p className="text-gray-500 text-sm italic">Your asteroid mining feasibility study will appear here...</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
