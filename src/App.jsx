import React, { useState, useMemo, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import posthog from "posthog-js";

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || "";

function formatINR(x) {
  return "₹" + Number(x).toLocaleString("en-IN");
}

function EMI({ principal, annualRate, years }) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return { emi: principal / n || 0, total: principal, interest: 0 };
  const emi = principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  const interest = total - principal;
  return { emi, total, interest };
}

function FD({ principal, annualRate, years }) {
  const r = annualRate / 100;
  const amount = principal * Math.pow(1 + r, years);
  const interest = amount - principal;
  return { amount, interest };
}

export default function App() {
  const [tab, setTab] = useState("emi");
  const [principal, setPrincipal] = useState(1000000);
  const [rate, setRate] = useState(6.5);
  const [tenure, setTenure] = useState(5);

  // A/B test: randomly assign variant once per session (persist to sessionStorage)
  const [variant, setVariant] = useState(() => {
    try {
      const saved = sessionStorage.getItem("ab_variant");
      if (saved) return saved;
      const v = Math.random() < 0.5 ? "A" : "B";
      sessionStorage.setItem("ab_variant", v);
      return v;
    } catch (e) {
      return Math.random() < 0.5 ? "A" : "B";
    }
  });

  useEffect(() => {
    if (POSTHOG_KEY) {
      posthog.init(POSTHOG_KEY, { api_host: "https://app.posthog.com" });
      posthog.identify();
      posthog.capture("$pageview");
    }
  }, []);

  const emiVals = useMemo(() => EMI({ principal, annualRate: rate, years: tenure }), [principal, rate, tenure]);
  const fdVals = useMemo(() => FD({ principal, annualRate: rate, years: tenure }), [principal, rate, tenure]);

  const pieData = tab === "emi" ? [
    { name: "Principal", value: principal },
    { name: "Interest", value: Math.round(emiVals.interest) }
  ] : [
    { name: "Principal", value: principal },
    { name: "Interest", value: Math.round(fdVals.interest) }
  ];

  // const handleClick = ()=>{
  //   console.log("AB click:", variant);
  //   if(POSTHOG_KEY){
  //     posthog.capture("ab_cta_click", { variant, tab, principal, rate, tenure });
  //   }
  // };

  const handleClick = () => {
    if (tab === "emi") {
      alert(
        `Your EMI is ${formatINR(Math.round(emiVals.emi))} per month.\n` +
        `Total Interest: ${formatINR(Math.round(emiVals.interest))}\n` +
        `Total Payment: ${formatINR(Math.round(emiVals.total))}`
      );
    } else {
      alert(
        `Your FD will mature to ${formatINR(Math.round(fdVals.amount))}.\n` +
        `Total Interest Earned: ${formatINR(Math.round(fdVals.interest))}`
      );
    }

    // Track A/B test click
    console.log("AB click:", variant);
    if (POSTHOG_KEY) {
      posthog.capture("ab_cta_click", { variant, tab, principal, rate, tenure });
    }
  };


  return (
    <div className="app">
      <div className="header">
        <div className="brand">Paisa_Bnao.com</div>
        <div className="tab-buttons">
          <button className={tab === "emi" ? "active" : ""} onClick={() => setTab("emi")}>Loan EMI Calculator</button>
          <button className={tab === "fd" ? "active" : ""} onClick={() => setTab("fd")}>FD Calculator</button>
        </div>
      </div>

      <div className="container">
        <div className="card controls">
          <h2 style={{ margin: 0 }}> {tab === "emi" ? "EMI Calculator" : "Fixed Deposit Calculator"}</h2>

          <div className="row" style={{ marginTop: 14 }}>
            <label>Loan amount / Deposit</label>
            <div className="input-inline">
              <input type="number" min="10000" max="5000000" value={principal} onChange={(e) => setPrincipal(Number(e.target.value) || 0)} />
              <div className="value">{formatINR(principal)}</div>
            </div>
          </div>
          <div className="row">
            <div className="range">
              <input type="range" min="10000" max="5000000" step="1000" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} style={{ width: "100%" }} />
            </div>
          </div>

          <div className="row">
            <label>Rate of interest (p.a)</label>
            <div className="input-inline">
              <input type="number" min="0" max="50" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} />
              <div className="value">{rate}%</div>
            </div>
          </div>
          <div className="row">
            <div className="range">
              <input type="range" min="0" max="20" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ width: "100%" }} />
            </div>
          </div>

          <div className="row">
            <label>Tenure (years)</label>
            <div className="input-inline">
              <input type="number" min="1" max="30" step="1" value={tenure} onChange={(e) => setTenure(Number(e.target.value) || 0)} />
              <div className="value">{tenure} Yr</div>
            </div>
          </div>
          <div className="row">
            <div className="range">
              <input type="range" min="1" max="30" step="1" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} style={{ width: "100%" }} />
            </div>
          </div>

          <div className="summary">
            {tab === "emi" ? (
              <>
                <div className="line"><div className="small">Monthly EMI</div><div className="big-num">{formatINR(Math.round(emiVals.emi))}</div></div>
                <div className="line"><div className="small">Principal amount</div><div className="big-num">{formatINR(principal)}</div></div>
                <div className="line"><div className="small">Total interest</div><div className="big-num">{formatINR(Math.round(emiVals.interest))}</div></div>
                <div className="line"><div className="small">Total amount</div><div className="big-num">{formatINR(Math.round(emiVals.total))}</div></div>
                <div className="cta">
                  {variant === "A" ? (
                    <button className="btn" onClick={handleClick}>Calculate Now</button>
                  ) : (
                    <button className="btn" onClick={handleClick}>Estimate Now</button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="line"><div className="small">Maturity amount</div><div className="big-num">{formatINR(Math.round(fdVals.amount))}</div></div>
                <div className="line"><div className="small">Principal amount</div><div className="big-num">{formatINR(principal)}</div></div>
                <div className="line"><div className="small">Total interest</div><div className="big-num">{formatINR(Math.round(fdVals.interest))}</div></div>
                <div className="cta">
                  {variant === "A" ? (
                    <button className="btn" onClick={handleClick}>Calculate Now</button>
                  ) : (
                    <button className="btn" onClick={handleClick}>Estimate Now</button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="right-col">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><b>{tab === "emi" ? "EMI Breakdown" : "FD Breakdown"}</b><div className="small">Principal vs Interest</div></div>
              <div className="chart-legend">
                <div className="legend-item"><div className="dot" style={{ background: "#eef2ff" }}></div><div className="small">Principal amount</div></div>
                <div className="legend-item"><div className="dot" style={{ background: "#2563eb" }}></div><div className="small">Interest amount</div></div>
              </div>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={70} outerRadius={100} paddingAngle={4}>
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={index === 0 ? "#eef2ff" : "#2563eb"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatINR(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card small">
            <div><b>Quick tips</b></div>
            <ul>
              <li>EMI uses standard monthly amortization formula.</li>
              <li>FD uses annual compounding for simplicity.</li>
              <li>This is a demo UI — not financial advice.</li>
            </ul>
            <div className="footer">© Paisa_Bnao.com</div>
          </div>
        </div>
      </div>
    </div>
  );
}
