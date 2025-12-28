"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

interface EthicsBreakdown {
  rating: string;
  summary: string;
}

interface Assessment {
  company_name: string;
  sector: string;
  overall_ethics_rating: string;
  ethics_confidence: string;
  ethics_tags: string[];
  headline_verdict: string;
  short_summary: string;
  ethics_breakdown: {
    customers: EthicsBreakdown;
    workers: EthicsBreakdown;
    communities_culture: EthicsBreakdown;
    environment: EthicsBreakdown;
    governance: EthicsBreakdown;
  };
  key_evidence_bullets: string[];
  verification_score?: number;
  official_sources_count?: number;
  verified_claims?: Array<{
    claim: string;
    verified: boolean;
    confidence: number;
    sources: Array<{ url: string; source_name: string }>;
  }>;
}

// Rating to numeric score for charts
function ratingToScore(rating: string): number {
  const map: Record<string, number> = {
    "Positive": 90, "Mostly Positive": 75, "Good": 70,
    "Mixed": 50, "Moderate": 45, "Unknown": 40,
    "Mostly Negative": 30, "Concerning": 25,
    "Negative": 15, "Poor": 10
  };
  return map[rating] || 50;
}

// Score to color
function scoreToColor(score: number): string {
  if (score >= 75) return "#c8e6c9";
  if (score >= 50) return "#fff0b3";
  if (score >= 30) return "#ffb4a2";
  return "#e17055";
}

function scoreToTextColor(score: number): string {
  if (score >= 75) return "#2d5a3d";
  if (score >= 50) return "#6d5c00";
  if (score >= 30) return "#6d3020";
  return "#fff";
}

// Category colors for visual consistency
const categoryStyles: Record<string, { bg: string; icon: string }> = {
  customers: { bg: "#d4eef9", icon: "👥" },
  workers: { bg: "#c8e6c9", icon: "👷" },
  communities_culture: { bg: "#e1d5f0", icon: "🏘️" },
  environment: { bg: "#d4e6a5", icon: "🌱" },
  governance: { bg: "#ffe5d4", icon: "⚖️" }
};

const categoryLabels: Record<string, string> = {
  customers: "Customer Ethics",
  workers: "Worker Treatment",
  communities_culture: "Community Impact",
  environment: "Environmental",
  governance: "Governance"
};

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();
  const companyName = decodeURIComponent(params.name as string);
  
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetchOrAnalyze = async () => {
      const safeName = companyName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      
      // Try to fetch existing summary
      try {
        const summaryRes = await fetch(`/api/company/${safeName}/summary`);
        if (summaryRes.ok) {
          const data = await summaryRes.json();
          setAssessment(data);
          setLoading(false);
          return;
        }
      } catch {
        // Continue to analyze
      }

      // No existing data, run analysis
      setAnalyzing(true);
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(p => Math.min(p + Math.random() * 15, 90));
      }, 2000);
      
      try {
        const analyzeRes = await fetch(`/api/company/${safeName}/analyze`, { method: 'POST' });
        clearInterval(progressInterval);
        setProgress(100);
        
        if (!analyzeRes.ok) {
          const errData = await analyzeRes.json();
          throw new Error(errData.details || errData.error || 'Analysis failed');
        }

        // Fetch the summary after analysis
        const summaryRes = await fetch(`/api/company/${safeName}/summary`);
        if (summaryRes.ok) {
          const data = await summaryRes.json();
          setAssessment(data);
        } else {
          throw new Error('Failed to fetch results after analysis');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
        setAnalyzing(false);
      }
    };

    fetchOrAnalyze();
  }, [companyName]);

  if (loading || analyzing) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#dbb8e0" }}>
        <div className="text-center bg-white/90 backdrop-blur-sm p-10 rounded-3xl shadow-xl max-w-md">
          <div className="mb-6">
            <span className="text-6xl animate-bounce inline-block">🔍</span>
          </div>
          <h2 className="text-2xl font-bold text-[#2d2a26] mb-3">{companyName}</h2>
          <p className="text-[#5a5651] mb-6">
            {analyzing ? "Analyzing ethics profile..." : "Loading..."}
          </p>
          
          {analyzing && (
            <>
              <div className="w-full bg-[#e1d5f0] rounded-full h-3 mb-4">
                <div 
                  className="bg-[#9b7bb8] h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-sm text-[#8a8580] space-y-1">
                <p>🔍 Searching public records...</p>
                <p>📰 Analyzing news articles...</p>
                <p>⚖️ Evaluating ethics factors...</p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#dbb8e0" }}>
        <div className="text-center max-w-md bg-white/90 p-10 rounded-3xl shadow-xl">
          <p className="text-6xl mb-4">❌</p>
          <h1 className="text-2xl font-bold text-[#2d2a26] mb-2">Analysis Failed</h1>
          <p className="text-[#5a5651] mb-6 text-sm">
            {error || "No results found for this company."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-2xl bg-[#9b7bb8] text-white font-semibold hover:bg-[#8a6aa7] transition-all"
          >
            Try Another Company
          </button>
        </div>
      </div>
    );
  }

  const overallScore = ratingToScore(assessment.overall_ethics_rating);

  return (
    <div className="min-h-screen" style={{ background: "#dbb8e0" }}>
      {/* Header */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-white/40 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center gap-4">
          <button
            onClick={() => router.push("/")}
            className="text-[#5a4a6a] hover:text-[#3a2a4a] transition-colors text-xl"
          >
            ← 
          </button>
          <h1 className="text-lg font-semibold text-[#2d2a26]">{assessment.company_name}</h1>
          <span className="text-sm text-[#8a8580]">{assessment.sector}</span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Card */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl mb-6">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            {/* Score Circle */}
            <div className="flex-shrink-0">
              <div 
                className="w-32 h-32 rounded-full flex items-center justify-center shadow-lg"
                style={{ background: scoreToColor(overallScore) }}
              >
                <div className="text-center">
                  <div className="text-4xl font-bold" style={{ color: scoreToTextColor(overallScore) }}>
                    {overallScore}
                  </div>
                  <div className="text-xs font-medium" style={{ color: scoreToTextColor(overallScore) }}>
                    / 100
                  </div>
                </div>
              </div>
            </div>
            
            {/* Summary */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-[#2d2a26] mb-2">
                {assessment.headline_verdict}
              </h2>
              <p className="text-[#5a5651] mb-4">
                {assessment.short_summary}
              </p>
              
              {/* Tags */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {assessment.ethics_tags?.slice(0, 5).map((tag, i) => (
                  <span 
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      background: ["#c8e6c9", "#ffe5d4", "#e1d5f0", "#d4eef9", "#fcd5dc"][i % 5],
                      color: ["#2d5a3d", "#6d4030", "#4a3d5c", "#2a4a5c", "#5c2a3d"][i % 5]
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Verification Score Card */}
        {assessment.verification_score !== undefined && (
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-6">
            <h3 className="text-lg font-bold text-[#2d2a26] mb-4 text-center">🔒 Claim Verification</h3>
            
            <div className="flex flex-col md:flex-row gap-6 items-center">
              {/* Verification Score Circle */}
              <div className="flex-shrink-0">
                <div 
                  className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg border-4"
                  style={{ 
                    background: scoreToColor(assessment.verification_score),
                    borderColor: assessment.verification_score >= 70 ? '#4caf50' : assessment.verification_score >= 40 ? '#ff9800' : '#f44336'
                  }}
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold" style={{ color: scoreToTextColor(assessment.verification_score) }}>
                      {assessment.verification_score}%
                    </div>
                    <div className="text-[10px] font-medium" style={{ color: scoreToTextColor(assessment.verification_score) }}>
                      VERIFIED
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Verification Details */}
              <div className="flex-1 text-center md:text-left">
                <p className="text-sm text-[#5a5651] mb-3">
                  Claims verified against <strong>{assessment.official_sources_count || 0}</strong> official government sources
                  including SEC, FTC, DOJ, OSHA, EPA, and DOL records.
                </p>
                
                {/* Official Sources Pills */}
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {['SEC', 'FTC', 'DOJ', 'OSHA', 'EPA', 'DOL'].map((source) => (
                    <span 
                      key={source}
                      className="px-2 py-1 rounded-full text-xs font-medium bg-[#e1d5f0] text-[#5a4a6a]"
                    >
                      {source}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Verified Claims List */}
            {assessment.verified_claims && assessment.verified_claims.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-[#2d2a26] mb-3">Verified Claims:</h4>
                <div className="space-y-2">
                  {assessment.verified_claims.slice(0, 5).map((claim, i) => (
                    <div 
                      key={i}
                      className="flex items-start gap-2 text-sm"
                    >
                      <span className={claim.verified ? "text-green-500" : "text-gray-400"}>
                        {claim.verified ? "✅" : "❓"}
                      </span>
                      <span className="text-[#5a5651] flex-1">{claim.claim}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {claim.confidence}% conf
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Ethics Breakdown - Visual Bars */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-6">
          <h3 className="text-lg font-bold text-[#2d2a26] mb-6 text-center">Ethics Breakdown</h3>
          
          <div className="space-y-4">
            {Object.entries(assessment.ethics_breakdown || {}).map(([key, value]) => {
              const score = ratingToScore(value.rating);
              const style = categoryStyles[key] || { bg: "#e1d5f0", icon: "📊" };
              const label = categoryLabels[key] || key;
              
              return (
                <div key={key} className="group">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{style.icon}</span>
                    <span className="font-medium text-[#2d2a26] flex-1">{label}</span>
                    <span 
                      className="px-2 py-1 rounded-lg text-sm font-semibold"
                      style={{ 
                        background: scoreToColor(score),
                        color: scoreToTextColor(score)
                      }}
                    >
                      {value.rating}
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div 
                      className="h-full rounded-full transition-all duration-700"
                      style={{ 
                        width: `${score}%`,
                        background: `linear-gradient(90deg, ${style.bg}, ${scoreToColor(score)})`
                      }}
                    />
                  </div>
                  
                  {/* Summary */}
                  <p className="text-sm text-[#8a8580] pl-10 line-clamp-2 group-hover:line-clamp-none transition-all">
                    {value.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Evidence */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-6">
          <h3 className="text-lg font-bold text-[#2d2a26] mb-4 text-center">Key Evidence</h3>
          
          <div className="grid gap-3">
            {assessment.key_evidence_bullets?.map((bullet, i) => (
              <div 
                key={i}
                className="flex items-start gap-3 p-3 rounded-2xl"
                style={{ background: ["#c8e6c9", "#ffe5d4", "#e1d5f0", "#d4eef9", "#fcd5dc"][i % 5] + "40" }}
              >
                <span className="text-lg">📌</span>
                <p className="text-sm text-[#2d2a26]">{bullet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <Link
            href={`/company/${encodeURIComponent(companyName)}/report`}
            className="px-6 py-3 rounded-2xl bg-white/90 text-[#5a4a6a] font-semibold hover:bg-white hover:shadow-lg transition-all border-2 border-white/60"
          >
            📝 View Full Report
          </Link>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-2xl bg-[#9b7bb8] text-white font-semibold hover:bg-[#8a6aa7] transition-all"
          >
            🔍 Search Another
          </button>
        </div>
      </main>
    </div>
  );
}
