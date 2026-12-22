import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../services/api";
import { useRecaptcha } from "../hooks/useRecaptcha";
import { useAuth } from "../context/AuthContext";

export default function ResetPassword() {
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const recaptcha = useRecaptcha();
  const { logout } = useAuth();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const recaptchaToken = await recaptcha("reset_password");
      await api.post("/auth/reset-password", { token, password, recaptchaToken });
      logout();
      setPassword("");
      window.history.replaceState(null, "", "/reset-password");
      setDone(true);
    } catch (err) {
      setError((axios.isAxiosError(err) && err.response?.data?.error) || "Unable to reset your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center bg-indigo-950 p-6 text-white">
      <section className="max-w-md w-full rounded-2xl bg-slate-900 p-8 space-y-6">
        <h1 className="text-2xl font-bold">Aurora Bank</h1>
        {done ? <p role="status">Password changed. Sign in with your new password.</p> :
          !/^[a-f0-9]{64}$/.test(token) ? <p>Open the full link from your password reset email.</p> :
          <form onSubmit={submit} className="space-y-4">
            <label className="block">New password
              <input type="password" autoComplete="new-password" required minLength={12}
                value={password} onChange={e => setPassword(e.target.value)}
                className="block w-full rounded-lg p-3 mt-2 bg-slate-800 border border-indigo-400" />
            </label>
            <p>Use at least 12 characters and at most 72 bytes.</p>
            {error && <p role="alert" className="text-red-300">{error}</p>}
            <button disabled={busy} className="bg-indigo-600 px-6 py-3 rounded-xl disabled:opacity-50">
              {busy ? "Saving…" : "Change password"}
            </button>
          </form>}
        <Link to="/login" className="inline-block text-indigo-200 underline">Back to sign in</Link>
      </section>
    </main>
  );
}
