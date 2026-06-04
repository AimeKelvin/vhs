import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Select from "../../components/Select";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    username: "",
    password: "",
    gender: "male",
    full_name: "",
    national_ID: "",
    phone: "",
    email: "",
    address: ""
  });

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await register(form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  }

  return (
    <AuthLayout title="Create customer account" subtitle="Join VRS, browse available vehicles, and reserve your ride.">
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        {error ? <div className="rounded bg-red-50 p-4 text-sm text-red-700 sm:col-span-2">{error}</div> : null}

        <Input label="Full name" value={form.full_name} onChange={(event) => updateField("full_name", event.target.value)} />
        <Input label="National ID" value={form.national_ID} onChange={(event) => updateField("national_ID", event.target.value)} />
        <Input label="Phone" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} />
        <Input label="Email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} />
        <Input label="Address" value={form.address} onChange={(event) => updateField("address", event.target.value)} />
        <Select label="Gender" value={form.gender} onChange={(event) => updateField("gender", event.target.value)}>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </Select>
        <Input label="Username" value={form.username} onChange={(event) => updateField("username", event.target.value)} />
        <Input label="Password" type="password" value={form.password} onChange={(event) => updateField("password", event.target.value)} />

        <Button type="submit" className="sm:col-span-2">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link to="/login" className="text-neutral-950 underline underline-offset-4">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}
