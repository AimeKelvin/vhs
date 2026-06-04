import React, { useEffect, useState } from "react";
import api from "../../services/api";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Input from "../../components/Input";
import PageHeader from "../../components/PageHeader";
import Select from "../../components/Select";
import StatusBadge from "../../components/StatusBadge";
import { money } from "../../utils/format";

const initialForm = {
  plate_number: "",
  brand: "",
  model: "",
  year: "",
  vehicle_type: "",
  purchase_price: "",
  status: "available"
};

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  async function loadVehicles() {
    const response = await api.get("/vehicles");
    setVehicles(response.data.data);
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreateForm() {
    setEditingVehicle(null);
    setForm(initialForm);
    setShowForm(true);
  }

  function openEditForm(vehicle) {
    setEditingVehicle(vehicle);
    setForm({
      plate_number: vehicle.plate_number,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      vehicle_type: vehicle.vehicle_type,
      purchase_price: vehicle.purchase_price,
      status: vehicle.status
    });
    setShowForm(true);
  }

  async function saveVehicle(event) {
    event.preventDefault();

    if (editingVehicle) {
      await api.put(`/vehicles/${editingVehicle.vehicleId}`, form);
    } else {
      await api.post("/vehicles", form);
    }

    setShowForm(false);
    loadVehicles();
  }

  async function deleteVehicle(id) {
    await api.delete(`/vehicles/${id}`);
    loadVehicles();
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Vehicles"
        description="Manage vehicle details. Unavailable status is controlled automatically by rentals."
        action={<Button onClick={openCreateForm}>Add vehicle</Button>}
      />

      {vehicles.length === 0 ? (
        <EmptyState title="No vehicles" message="Create the first vehicle." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-neutral-100 text-neutral-600">
              <tr>
                <th className="p-3">Vehicle</th>
                <th className="p-3">Plate</th>
                <th className="p-3">Type</th>
                <th className="p-3">Year</th>
                <th className="p-3">Purchase price</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle) => (
                <tr key={vehicle.vehicleId} className="border-t border-neutral-200">
                  <td className="p-3">
                    {vehicle.brand} {vehicle.model}
                  </td>
                  <td className="p-3">{vehicle.plate_number}</td>
                  <td className="p-3">{vehicle.vehicle_type}</td>
                  <td className="p-3">{vehicle.year}</td>
                  <td className="p-3">{money(vehicle.purchase_price)}</td>
                  <td className="p-3">
                    <StatusBadge value={vehicle.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" onClick={() => openEditForm(vehicle)}>
                        Edit
                      </Button>
                      <Button variant="danger" onClick={() => deleteVehicle(vehicle.vehicleId)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={saveVehicle} className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg">
            <div className="mb-5">
              <p className="text-sm text-neutral-500">{editingVehicle ? "Edit vehicle" : "New vehicle"}</p>
              <h2 className="mt-1 text-xl text-neutral-900">Vehicle details</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Plate number" value={form.plate_number} onChange={(event) => updateField("plate_number", event.target.value)} />
              <Input label="Brand" value={form.brand} onChange={(event) => updateField("brand", event.target.value)} />
              <Input label="Model" value={form.model} onChange={(event) => updateField("model", event.target.value)} />
              <Input label="Year" type="number" value={form.year} onChange={(event) => updateField("year", event.target.value)} />
              <Input label="Vehicle type" value={form.vehicle_type} onChange={(event) => updateField("vehicle_type", event.target.value)} />
              <Input label="Purchase price" type="number" value={form.purchase_price} onChange={(event) => updateField("purchase_price", event.target.value)} />
              <Select label="Status" value={form.status} onChange={(event) => updateField("status", event.target.value)}>
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
              </Select>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit">Save vehicle</Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
