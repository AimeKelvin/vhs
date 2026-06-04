import React, { useEffect, useState } from "react";
import api from "../../services/api";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import { money, niceDate } from "../../utils/format";

export default function MyRentals() {
  const [rentals, setRentals] = useState([]);

  async function loadRentals() {
    const response = await api.get("/rentals/my");
    setRentals(response.data.data);
  }

  async function cancelRental(id) {
    await api.put(`/rentals/my/${id}/cancel`);
    loadRentals();
  }

  function canCancel(rental) {
    return !["completed", "cancelled"].includes(rental.rental_status);
  }

  useEffect(() => {
    loadRentals();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Customer"
        title="My rentals"
        description="View your reservations, rental dates, return date, fees, and automatic statuses."
      />

      {rentals.length === 0 ? (
        <EmptyState title="No rentals yet" message="Reserve a vehicle to see it here." />
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => (
            <article
              key={rental.reserveId}
              className="rounded-lg border border-neutral-200 bg-white p-5"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-lg text-neutral-900">
                    {rental.brand} {rental.model}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">{rental.plate_number}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={rental.reservation_status} />
                  <StatusBadge value={rental.rental_status} />
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-5">
                <p>Start: {niceDate(rental.start_date)}</p>
                <p>End: {niceDate(rental.end_date)}</p>
                <p>Return: {niceDate(rental.return_date)}</p>
                <p>Fee: {money(rental.rental_fee)}</p>
                <p>Type: {rental.vehicle_type}</p>
              </div>

              {canCancel(rental) ? (
                <div className="mt-4">
                  <Button variant="secondary" onClick={() => cancelRental(rental.reserveId)}>
                    Cancel rental
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
