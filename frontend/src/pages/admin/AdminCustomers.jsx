import React, { useEffect, useState } from "react";
import api from "../../services/api";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import { niceDate } from "../../utils/format";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);

  async function loadCustomers() {
    const response = await api.get("/customers");
    setCustomers(response.data.data);
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Customers"
        description="View every customer who created an account. This page is not for bookings."
      />

      {customers.length === 0 ? (
        <EmptyState title="No customers" message="Registered customers will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-neutral-100 text-neutral-600">
              <tr>
                <th className="p-3">Full name</th>
                <th className="p-3">Username</th>
                <th className="p-3">National ID</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Email</th>
                <th className="p-3">Address</th>
                <th className="p-3">Gender</th>
                <th className="p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.customerId} className="border-t border-neutral-200">
                  <td className="p-3">{customer.full_name}</td>
                  <td className="p-3">{customer.username}</td>
                  <td className="p-3">{customer.national_ID}</td>
                  <td className="p-3">{customer.phone}</td>
                  <td className="p-3">{customer.email}</td>
                  <td className="p-3">{customer.address}</td>
                  <td className="p-3">{customer.gender}</td>
                  <td className="p-3">{niceDate(customer.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
