
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      if (error || !data.session) {
        setMessage(
          "This recovery link is invalid or expired. Please request a new one."
        );
      } else {
        setReady(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setReady(true);
        setMessage("");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Use at least 8 characters for your password.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Password updated successfully. You can now log in.");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-7 shadow-lg space-y-5"
      >
        <h1 className="text-2xl font-bold text-slate-900">
          Reset admin password
        </h1>

        <p className="text-slate-600">
          Choose a new password for your Gentu admin account.
        </p>

        {ready ? (
          <>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border p-3"
            />

            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border p-3"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Updating..." : "Save new password"}
            </button>
          </>
        ) : (
          <p className="text-slate-600">
            Checking your recovery link...
          </p>
        )}

        {message && (
          <p className="text-sm text-slate-700" role="status">
            {message}
          </p>
        )}

        <a
          href="/admin"
          className="block text-center text-blue-700 underline"
        >
          Return to admin login
        </a>
      </form>
    </main>
  );
}
