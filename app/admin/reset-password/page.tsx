
"use client";

import { useEffect, useState } from "react";
import { supabase as supabaseClient } from "../../../lib/supabase";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    if (!supabaseClient) {
      setMessage("Supabase connection is unavailable. Please try again later.");
      return;
    }

    async function checkRecoverySession() {
      const { data, error } = await supabaseClient.auth.getSession();

      if (!active) return;

      if (error || !data.session) {
        setMessage(
          "Your recovery link is invalid or expired. Please request a new password reset email."
        );
        return;
      }

      setReady(true);
    }

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((event, session) => {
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

    if (!supabaseClient) {
      setMessage("Supabase connection is unavailable.");
      return;
    }

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabaseClient.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setPassword("");
    setConfirmPassword("");
    setReady(false);

    setMessage(
      "Your password has been updated successfully. You can now return to the admin login."
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-7 shadow-lg space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Reset Admin Password
          </h1>

          <p className="mt-2 text-slate-600">
            Gentu's Dry Cleaners
          </p>
        </div>

        <p className="text-sm text-slate-600">
          Enter your new admin password below.
        </p>

        {ready && (
          <>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                New password
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirm new password
              </label>

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Updating password..." : "Save New Password"}
            </button>
          </>
        )}

        {message && (
          <div
            role="status"
            className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700"
          >
            {message}
          </div>
        )}

        <a
          href="/admin"
          className="block text-center font-medium text-blue-700 underline"
        >
          Return to Admin Login
        </a>
      </form>
    </main>
  );
}
