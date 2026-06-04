import React, { useEffect, useState } from "react";
import api from "../../services/api";
import PageHeader from "../../components/PageHeader";
import { money } from "../../utils/format";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  async function loadStats() {
    const response = await api.get("/rentals/admin/stats");
    setStats(response.data);
  }

  useEffect(() => {
    loadStats();
  }, []);

  const cards = [
    { label: "Vehicles", value: stats?.vehicles?.total || 0 },
    { label: "Available", value: stats?.vehicles?.available || 0 },
    { label: "Unavailable", value: stats?.vehicles?.unavailable || 0 },
    { label: "Maintenance", value: stats?.vehicles?.maintenance || 0 },
    { label: "Customers", value: stats?.customers?.total || 0 },
    { label: "Revenue", value: money(stats?.rentals?.revenue || 0) }
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Rental operations overview"
        description="Monitor vehicles, customers, automatic rental statuses, and revenue."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">{card.label}</p>
            <p className="mt-4 text-2xl tracking-tight text-neutral-950">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
