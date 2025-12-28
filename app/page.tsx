"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

// Pastel colors matching keyboard
const pastelColors = [
  "#c8e6c9", "#ffe5d4", "#fcd5dc", "#d4eef9", 
  "#fff0b3", "#e1d5f0", "#ffb4a2", "#d4e6a5"
];

// Multiple logo API sources for better coverage
function getLogoUrls(companyName: string): string[] {
  const name = companyName.toLowerCase();
  const domain = companyDomains[name] || `${name.replace(/[^a-z0-9]/g, '')}.com`;
  const cleanName = name.replace(/[^a-z0-9]/g, '');
  
  return [
    // Clearbit - best quality
    `https://logo.clearbit.com/${domain}`,
    // Google favicon fallback (always works)
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    // DuckDuckGo icons
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
  ];
}

// Known company domains for accurate logo lookup
const companyDomains: Record<string, string> = {
  "patagonia": "patagonia.com",
  "nestle": "nestle.com",
  "shein": "shein.com",
  "apple": "apple.com",
  "nike": "nike.com",
  "ben & jerry's": "benjerry.com",
  "ben and jerry's": "benjerry.com",
  "ben jerry": "benjerry.com",
  "amazon": "amazon.com",
  "toms": "toms.com",
  "ugg": "ugg.com",
  "ugg boots": "ugg.com",
  "google": "google.com",
  "microsoft": "microsoft.com",
  "meta": "meta.com",
  "facebook": "meta.com",
  "tesla": "tesla.com",
  "walmart": "walmart.com",
  "target": "target.com",
  "starbucks": "starbucks.com",
  "mcdonalds": "mcdonalds.com",
  "mcdonald's": "mcdonalds.com",
  "coca-cola": "coca-cola.com",
  "coke": "coca-cola.com",
  "pepsi": "pepsico.com",
  "adidas": "adidas.com",
  "h&m": "hm.com",
  "zara": "zara.com",
  "uniqlo": "uniqlo.com",
  "gap": "gap.com",
  "forever 21": "forever21.com",
  "lululemon": "lululemon.com",
  "under armour": "underarmour.com",
  "puma": "puma.com",
  "new balance": "newbalance.com",
  "reebok": "reebok.com",
  "converse": "converse.com",
  "vans": "vans.com",
  "north face": "thenorthface.com",
  "the north face": "thenorthface.com",
  "columbia": "columbia.com",
  "rei": "rei.com",
  "ikea": "ikea.com",
  "costco": "costco.com",
  "whole foods": "wholefoodsmarket.com",
  "trader joe's": "traderjoes.com",
  "trader joes": "traderjoes.com",
  "chipotle": "chipotle.com",
  "chick-fil-a": "chick-fil-a.com",
  "chick fil a": "chick-fil-a.com",
  "in-n-out": "in-n-out.com",
  "five guys": "fiveguys.com",
  "subway": "subway.com",
  "burger king": "bk.com",
  "wendy's": "wendys.com",
  "wendys": "wendys.com",
  "taco bell": "tacobell.com",
  "kfc": "kfc.com",
  "dominos": "dominos.com",
  "domino's": "dominos.com",
  "pizza hut": "pizzahut.com",
  "papa johns": "papajohns.com",
  "papa john's": "papajohns.com",
};

// Initial demo tiles
const initialCompanies = [
  { name: "Patagonia", score: 92, category: "Apparel", bg: "#c8e6c9" },
  { name: "Nestle", score: 28, category: "Food & Beverage", bg: "#ffe5d4" },
  { name: "Shein", score: 15, category: "Fast Fashion", bg: "#fcd5dc" },
  { name: "Apple", score: 61, category: "Technology", bg: "#d4eef9" },
  { name: "Nike", score: 45, category: "Sportswear", bg: "#fff0b3" },
  { name: "Ben & Jerry's", score: 88, category: "Food & Beverage", bg: "#e1d5f0" },
  { name: "Amazon", score: 38, category: "E-Commerce", bg: "#ffb4a2" },
  { name: "TOMS", score: 85, category: "Footwear", bg: "#d4e6a5" },
];

interface Company {
  name: string;
  score: number;
  category: string;
  bg: string;
  isNew?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-[#c8e6c9] text-[#2d5a3d]";
  if (score >= 60) return "bg-[#d4e6a5] text-[#3d5a2d]";
  if (score >= 40) return "bg-[#fff0b3] text-[#6d5c00]";
  if (score >= 20) return "bg-[#ffb4a2] text-[#6d3020]";
  return "bg-[#e17055] text-white";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Moderate";
  if (score >= 20) return "Concerning";
  return "Poor";
}

// Logo component with multiple fallback sources
function CompanyLogo({ name, size = 48 }: { name: string; size?: number }) {
  const [urlIndex, setUrlIndex] = useState(0);
  const logoUrls = getLogoUrls(name);
  
  const handleError = () => {
    if (urlIndex < logoUrls.length - 1) {
      setUrlIndex(urlIndex + 1);
    }
  };
  
  // Always show a logo - Google favicons work for any domain
  return (
    <div 
      className="rounded-xl bg-white overflow-hidden shadow-sm flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <img
        src={logoUrls[urlIndex]}
        alt={`${name} logo`}
        width={size - 8}
        height={size - 8}
        className="object-contain"
        onError={handleError}
        style={{ maxWidth: size - 8, maxHeight: size - 8 }}
      />
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const router = useRouter();

  // Load searched companies from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("authy_companies");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCompanies([...parsed, ...initialCompanies.filter(
          c => !parsed.some((p: Company) => p.name.toLowerCase() === c.name.toLowerCase())
        )]);
      } catch { /* ignore */ }
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    
    // Add new tile immediately with loading state
    const newCompany: Company = {
      name: query.trim(),
      score: 0,
      category: "Analyzing...",
      bg: pastelColors[companies.length % pastelColors.length],
      isNew: true
    };
    
    const updatedCompanies = [newCompany, ...companies.filter(
      c => c.name.toLowerCase() !== query.trim().toLowerCase()
    )];
    setCompanies(updatedCompanies);
    
    // Navigate to company page (will trigger analysis)
    router.push(`/company/${encodeURIComponent(query.trim())}`);
  };

  const filters = [
    { id: "labor", label: "Labor Ethics", bg: "#c8e6c9", text: "#2d5a3d" },
    { id: "environment", label: "Environment", bg: "#ffe5d4", text: "#6d4030" },
    { id: "legal", label: "Legal History", bg: "#e1d5f0", text: "#4a3d5c" },
    { id: "ip", label: "IP Integrity", bg: "#d4eef9", text: "#2a4a5c" },
    { id: "employee", label: "Employee Values", bg: "#fcd5dc", text: "#5c2a3d" },
  ];

  return (
    <div className="min-h-screen">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Section */}
        <div className="flex flex-col items-center justify-center text-center pt-12 pb-8">
          <div className="mb-6">
            <span className="text-6xl">🔍</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#2d2a26] mb-2">
            Authy
          </h1>
          <p className="text-base text-[#5a5651] max-w-2xl mb-1">
            Know the truth behind the brands you support
          </p>
          <p className="text-xs text-[#8a8580] max-w-2xl mb-6">
            Ethics scores based on labor practices, environmental impact, legal history, IP integrity & employee treatment
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="w-full max-w-lg mb-6">
            <div className="flex gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any company..."
                className="flex-1 px-6 py-4 text-base rounded-2xl border-2 border-white/60 bg-white/90 text-[#2d2a26] placeholder-[#a8a49e] focus:outline-none focus:border-[#c8e6c9] focus:ring-4 focus:ring-[#c8e6c9]/40 transition-all shadow-lg backdrop-blur-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-4 text-base font-semibold rounded-2xl bg-white/90 text-[#5a4a6a] hover:bg-white hover:text-[#4a3a5a] disabled:opacity-50 transition-all shadow-lg hover:shadow-xl border-2 border-white/60"
              >
                {loading ? (
                  <span className="animate-spin">⏳</span>
                ) : "Search"}
              </button>
            </div>
          </form>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(activeFilter === filter.id ? null : filter.id)}
                style={{ 
                  backgroundColor: activeFilter === filter.id ? filter.bg : "rgba(255,255,255,0.7)",
                  color: filter.text,
                  borderColor: filter.bg
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold border-2 transition-all duration-200 hover:scale-105 ${
                  activeFilter === filter.id ? "shadow-md" : "hover:shadow-sm"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Company Tiles Grid */}
        <div className="mb-8">
          <h2 className="text-center text-sm font-semibold text-[#5a4a6a] uppercase tracking-wider mb-6">
            {activeFilter ? `Filtered by ${filters.find(f => f.id === activeFilter)?.label}` : "Explore Companies"}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {companies.map((company, index) => (
              <button
                key={`${company.name}-${index}`}
                onClick={() => router.push(`/company/${encodeURIComponent(company.name)}`)}
                className={`group cursor-pointer relative overflow-hidden ${
                  company.isNew ? "animate-pulse" : ""
                }`}
              >
                {/* Glossy iPhone-style tile */}
                <div 
                  className="relative p-5 rounded-3xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                  style={{ backgroundColor: company.bg }}
                >
                  {/* Gloss overlay */}
                  <div 
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                      background: "linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.05) 100%)",
                    }}
                  />
                  
                  {/* Inner border for depth */}
                  <div 
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.6), inset 0 -1px 1px rgba(0,0,0,0.05)",
                    }}
                  />
                  
                  {/* Content */}
                  <div className="relative z-10">
                    {/* Logo & Score Row */}
                    <div className="flex items-start justify-between mb-3">
                      <CompanyLogo name={company.name} size={48} />
                      {company.score > 0 ? (
                        <div className={`px-3 py-1 rounded-xl font-bold text-lg shadow-sm ${getScoreColor(company.score)}`}>
                          {company.score}
                        </div>
                      ) : (
                        <div className="px-3 py-1 rounded-xl font-bold text-sm bg-white/70 text-gray-500 shadow-sm">
                          ...
                        </div>
                      )}
                    </div>
                    
                    {/* Company Name */}
                    <h3 className="font-semibold text-[#2d2a26] text-base mb-1 group-hover:text-[#1a5235] transition-colors text-left">
                      {company.name}
                    </h3>
                    
                    {/* Category */}
                    <p className="text-xs text-[#5a5651] mb-2 text-left">
                      {company.category}
                    </p>
                    
                    {/* Score Label */}
                    {company.score > 0 && (
                      <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-medium shadow-sm ${getScoreColor(company.score)}`}>
                        {getScoreLabel(company.score)}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-[#8a7a9a]">
        <p className="mb-2">Authy — Transparent brand ethics for conscious consumers</p>
        <div className="flex justify-center gap-4">
          <a href="#" className="hover:text-[#5a4a6a] transition-colors">About</a>
          <a href="#" className="hover:text-[#5a4a6a] transition-colors">Methodology</a>
          <a href="#" className="hover:text-[#5a4a6a] transition-colors">API</a>
        </div>
      </footer>
    </div>
  );
}
