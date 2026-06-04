import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import { money, niceDate } from "../../utils/format";

function escapeCsvValue(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export default function AdminRentals() {
  const [rentals, setRentals] = useState([]);
  const [report, setReport] = useState([]);

  const summary = useMemo(() => {
    return {
      total: report.length,
      revenue: report.reduce((sum, row) => sum + Number(row.rental_fee || 0), 0),
      inProgress: report.filter((row) => row.rental_status === "in_progress").length,
      completed: report.filter((row) => row.rental_status === "completed").length
    };
  }, [report]);

  async function loadData() {
    const [rentalsResponse, reportResponse] = await Promise.all([
      api.get("/rentals/admin"),
      api.get("/rentals/admin/report")
    ]);

    setRentals(rentalsResponse.data.data);
    setReport(reportResponse.data.data);
  }

  function exportCsv() {
    const headers = [
      "Customer Fullname",
      "National ID",
      "Phone",
      "Reservation Date",
      "Rental Date",
      "Rental End Date",
      "Reservation Status",
      "Return Date",
      "Rental Fee",
      "Rental Status",
      "Vehicle"
    ];

    const rows = report.map((row) => [
      row.customer_fullname,
      row.customer_national_ID,
      row.customer_phone,
      niceDate(row.reservation_date),
      niceDate(row.rental_date),
      niceDate(row.rental_end_date),
      row.reservation_status,
      niceDate(row.return_date),
      row.rental_fee,
      row.rental_status,
      `${row.plate_number} ${row.vehicle_name}`
    ]);

    const csv = [headers, ...rows]
      .map((line) => line.map(escapeCsvValue).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "vrs-rental-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    const rows = report
      .map(
        (row) => `
          <tr>
            <td>${row.customer_fullname}</td>
            <td>${row.customer_national_ID}</td>
            <td>${row.customer_phone}</td>
            <td>${niceDate(row.reservation_date)}</td>
            <td>${niceDate(row.rental_date)}</td>
            <td>${niceDate(row.rental_end_date)}</td>
            <td>${row.reservation_status}</td>
            <td>${niceDate(row.return_date)}</td>
            <td>${money(row.rental_fee)}</td>
            <td>${row.rental_status}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open("", "_blank");

    printWindow.document.write(`
      <html>
        <head>
          <title>VRS Rental Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            h1 { margin-bottom: 4px; font-size: 24px; }
            p { color: #6b7280; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
            th { background: #e0f2fe; color: #075985; text-align: left; }
            th, td { border: 1px solid #d1d5db; padding: 8px; }
            .stats { display: flex; gap: 12px; margin-top: 18px; }
            .card { border: 1px solid #d1d5db; padding: 10px; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>Vehicle Reservation Rental Report</h1>
          <p>Generated from system records. Statuses are calculated automatically from booking dates.</p>
          <div class="stats">
            <div class="card">Total rentals: ${summary.total}</div>
            <div class="card">Revenue: ${money(summary.revenue)}</div>
            <div class="card">In progress: ${summary.inProgress}</div>
            <div class="card">Completed: ${summary.completed}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>National ID</th>
                <th>Phone</th>
                <th>Reservation Date</th>
                <th>Rental Date</th>
                <th>End Date</th>
                <th>Reservation Status</th>
                <th>Return Date</th>
                <th>Fee</th>
                <th>Rental Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Rentals and report"
        description="Read-only rental report. Dates and statuses come from customer bookings and system rules."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button onClick={exportPdf}>Export PDF</Button>
          </div>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-sky-100 bg-sky-50 p-4">
          <p className="text-sm text-sky-700">Total rentals</p>
          <p className="mt-1 text-2xl text-sky-950">{summary.total}</p>
        </div>
        <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-sm text-emerald-700">Revenue</p>
          <p className="mt-1 text-2xl text-emerald-950">{money(summary.revenue)}</p>
        </div>
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
          <p className="text-sm text-amber-700">In progress</p>
          <p className="mt-1 text-2xl text-amber-950">{summary.inProgress}</p>
        </div>
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-sm text-neutral-500">Completed</p>
          <p className="mt-1 text-2xl text-neutral-950">{summary.completed}</p>
        </div>
      </div>

      {rentals.length === 0 ? (
        <EmptyState title="No rentals yet" message="Customer reservations will appear here." />
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => (
            <article key={rental.reserveId} className="rounded-lg bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-lg text-neutral-950">{rental.full_name}</h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    {rental.national_ID} · {rental.phone} · {rental.email}
                  </p>
                  <p className="mt-3 text-sm text-neutral-600">
                    {rental.plate_number} · {rental.brand} {rental.model}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={rental.reservation_status} />
                  <StatusBadge value={rental.rental_status} />
                </div>
              </div>

              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-5">
                <div className="rounded bg-neutral-50 p-3">
                  <p className="text-neutral-500">Reserved</p>
                  <p className="mt-1 text-neutral-900">{niceDate(rental.reservation_date)}</p>
                </div>
                <div className="rounded bg-neutral-50 p-3">
                  <p className="text-neutral-500">Start</p>
                  <p className="mt-1 text-neutral-900">{niceDate(rental.start_date)}</p>
                </div>
                <div className="rounded bg-neutral-50 p-3">
                  <p className="text-neutral-500">End</p>
                  <p className="mt-1 text-neutral-900">{niceDate(rental.end_date)}</p>
                </div>
                <div className="rounded bg-neutral-50 p-3">
                  <p className="text-neutral-500">Return</p>
                  <p className="mt-1 text-neutral-900">{niceDate(rental.return_date)}</p>
                </div>
                <div className="rounded bg-neutral-50 p-3">
                  <p className="text-neutral-500">Fee</p>
                  <p className="mt-1 text-neutral-900">{money(rental.rental_fee)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
