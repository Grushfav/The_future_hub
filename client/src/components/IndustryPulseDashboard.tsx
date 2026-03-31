import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TrendRow = {
  id: number;
  industry_name: string;
  growth_indicator: number;
  report_summary: string;
};

export default function IndustryPulseDashboard({
  data,
}: {
  data: TrendRow[];
}) {
  const chartData = data.map((d) => ({
    name: d.industry_name,
    growth: d.growth_indicator,
    summary: d.report_summary,
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] bg-white p-4 shadow-md border border-black/5">
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#003366] mb-1">
          Industry Pulse
        </h2>
        <p className="text-sm text-[#003366]/70 mb-4">
          Growth indicators from the Future Hub trends dataset (SQLite).
        </p>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00336615" />
              <XAxis dataKey="name" tick={{ fill: "#003366", fontSize: 12 }} />
              <YAxis
                tick={{ fill: "#003366", fontSize: 12 }}
                label={{
                  value: "% YoY (mock)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#003366",
                  fontSize: 11,
                }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid rgba(0,51,102,0.1)",
                }}
                formatter={(value: number) => [`${value}%`, "Growth"]}
              />
              <Bar dataKey="growth" fill="#003366" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {data.map((d) => (
          <li
            key={d.id}
            className="rounded-[12px] bg-white p-4 shadow-md border border-black/5"
          >
            <p className="font-semibold text-[#003366]">{d.industry_name}</p>
            <p className="text-sm text-[#003366]/80 mt-2">{d.report_summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
