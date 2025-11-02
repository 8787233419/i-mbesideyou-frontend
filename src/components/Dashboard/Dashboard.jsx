import React, { useEffect, useState } from "react";
import { MessageSquare, Clock, AlertCircle, CheckCircle } from "lucide-react";
import MetricCard from "./MetricCard";
import QueryTabs from "./QueryTabs";
import { API } from "../../config/api";

const Dashboard = () => {
  const [metrics, setMetrics] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch stats + unanswered queries
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [statsRes, queriesRes] = await Promise.all([
          API.queries.getStats(),
          API.queries.getUnanswered(),
        ]);

        const stats = statsRes.data?.stats || {};
        const fetchedQueries = queriesRes.data?.queries || [];

        setMetrics([
          { title: "Total Queries", value: stats["total"] || 0, icon: MessageSquare, color: "bg-blue-500" },
          { title: "Response Rate", value: `${stats.response_rate || 0}%`, icon: CheckCircle, color: "bg-green-500" },
          { title: "Avg Response Time", value: `${stats.avg_response_time || "-"} min`, icon: Clock, color: "bg-yellow-500" },
          { title: "Unanswered", value: stats["pending"] || 0, icon: AlertCircle, color: "bg-red-500" },
        ]);

        setQueries(fetchedQueries);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading)
    return (
      <div className="p-6 text-center text-gray-500">
        Loading dashboard data...
      </div>
    );

  if (error)
    return (
      <div className="p-6 text-center text-red-500 font-semibold">
        {error}
      </div>
    );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <MetricCard key={i} {...m} />
        ))}
      </div>

      {/* Queries Section */}
      <QueryTabs data={queries} refreshData={() => window.location.reload()} />
    </div>
  );
};

export default Dashboard;