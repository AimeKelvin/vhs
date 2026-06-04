import React, { useEffect, useState } from "react";
import api from "../../services/api";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Input from "../../components/Input";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import { money } from "../../utils/format";

const emptyForm = {
  start_date: "",
  end_date: "",
  return_date: "",
  notes: ""
};

export default function CustomerVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);

  async function loadVehicles() {
    const response = await api.get("/vehicles/available");
    setVehicles(response.data.data);
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function reserveVehicle(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await api.post("/rentals", {
        ...form,
        vehicleId: selectedVehicle.vehicleId
      });

      setMessage(`${response.data.message}. Fee: ${money(response.data.rental_fee)}`);
      setSelectedVehicle(null);
      setForm(emptyForm);
      loadVehicles();
    } catch (error) {
      setMessage(error.response?.data?.message || "Reservation failed");
    }
  }

  function openReserveForm(vehicle) {
    setSelectedVehicle(vehicle);
    setForm(emptyForm);
    setMessage("");
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Customer"
        title="Available vehicles"
        description="Choose a vehicle, select rental dates, and confirm your reservation."
      />

      {message ? (
        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}

      {vehicles.length === 0 ? (
        <EmptyState title="No vehicles available" message="Please check again later." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <article
              key={vehicle.vehicleId}
              className="rounded-lg border border-neutral-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg text-neutral-900">
                    {vehicle.brand} {vehicle.model}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">{vehicle.plate_number}</p>
                </div>
                <StatusBadge value={vehicle.status} />
              </div>

              <div className="mt-4 space-y-2 text-sm text-neutral-700">
                <p>Type: {vehicle.vehicle_type}</p>
                <p>Year: {vehicle.year}</p>
                <p>Purchase price: {money(vehicle.purchase_price)}</p>
              </div>

              <Button className="mt-5 w-full" onClick={() => openReserveForm(vehicle)}>
                Reserve
              </Button>
            </article>
          ))}
        </div>
      )}

      {selectedVehicle ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={reserveVehicle}
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg"
          >
            <div className="mb-5">
              <p className="text-sm text-neutral-500">Reserve vehicle</p>
              <h2 className="mt-1 text-xl text-neutral-900">
                {selectedVehicle.brand} {selectedVehicle.model}
              </h2>
              <p className="mt-2 text-sm text-neutral-500">
                Return date is selected here by the customer. Statuses will update automatically.
              </p>
            </div>

            <div className="space-y-4">
              <Input
                label="Rental start date"
                type="date"
                value={form.start_date}
                onChange={(event) => updateField("start_date", event.target.value)}
              />
              <Input
                label="Rental end date"
                type="date"
                value={form.end_date}
                onChange={(event) => updateField("end_date", event.target.value)}
              />
              <Input
                label="Return date"
                type="date"
                value={form.return_date}
                onChange={(event) => updateField("return_date", event.target.value)}
              />
              <Input
                label="Notes optional"
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedVehicle(null)}>
                Cancel
              </Button>
              <Button type="submit">Confirm</Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
