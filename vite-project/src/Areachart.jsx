
import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function AreaChartGitHub({ username }) {
  const [data, setData] = useState([]);
  const [totalContributions, setTotalContributions] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) return;

    const fetchContributions = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://127.0.0.1:8000/contributions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ username })
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to fetch contributions");
        }

        if (result.error) {
    throw new Error(
        `${result.error}: ${JSON.stringify(result.details)}`
    );
}

        const contributionData = result.weeks.flatMap((week) =>
          week.contributionDays.map((day) => ({
            date: day.date,
            contributions: day.contributionCount
          }))
        );

        setData(contributionData);
        setTotalContributions(result.total_contributions);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchContributions();
  }, [username]);

  if (!username) {
    return <div className="chart-message">Search for a GitHub profile to see contributions.</div>;
  }

  if (loading) {
    return <div className="chart-message">Loading contributions...</div>;
  }

  if (error) {
    return <div className="chart-message">{error}</div>;
  }

  return (
    <div className="AreaChartGitHub">
      <div className="chart-total">
        <span>Total Contributions</span>
        <h3>{totalContributions.toLocaleString()}</h3>
      </div>

      <ResponsiveContainer width="100%" height={140}>
        <AreaChart
          data={data}
          margin={{
            top: 5,
            right: 5,
            left: -25,
            bottom: 0
          }}
        >
          <defs>
            <linearGradient
              id="greenGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#4ade80"
                stopOpacity={0.65}
              />
              <stop
                offset="100%"
                stopColor="#4ade80"
                stopOpacity={0.03}
              />
            </linearGradient>

            <linearGradient
              id="blueGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#60a5fa"
                stopOpacity={0.6}
              />
              <stop
                offset="100%"
                stopColor="#60a5fa"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#777"
            strokeOpacity={0.35}
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tickFormatter={(date) => date.slice(5, 7)}
            tick={{ fill: "#aaa", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={29}
          />

          <YAxis
            tick={{ fill: "#aaa", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />

          <Tooltip
            contentStyle={{
              background: "#080720",
              border: "1px solid #6256d9",
              borderRadius: "8px",
              color: "#fff"
            }}
            labelStyle={{
              color: "#aaa"
            }}
            formatter={(value) => [
              `${value} contributions`,
              "Activity"
            ]}
            labelFormatter={(date) => date}
          />

          <Area
            type="monotone"
            dataKey="contributions"
            stroke="#4ade80"
            strokeWidth={2}
            fill="url(#greenGradient)"
            activeDot={{
              r: 4,
              fill: "#4ade80"
            }}
          />

          <Area
            type="monotone"
            dataKey="contributions"
            stroke="#60a5fa"
            strokeWidth={1}
            fill="url(#blueGradient)"
            fillOpacity={0.35}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default AreaChartGitHub;