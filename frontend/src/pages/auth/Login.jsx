import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    username: "admin",
    password: "admin123"
  });

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const user = await login(form);
      navigate(user.role === "admin" ? "/admin" : "/customer");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Login to manage your rentals or continue booking vehicles.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? <div className="rounded bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

        <Input
          label="Username"
          value={form.username}
          onChange={(event) => updateField("username", event.target.value)}
        />

        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
        />

        <Button type="submit" className="w-full">
          Login
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        New customer?{" "}
        <Link to="/register" className="text-neutral-950 underline underline-offset-4">
          Create your account
        </Link>
      </p>
    </AuthLayout>
  );
}
