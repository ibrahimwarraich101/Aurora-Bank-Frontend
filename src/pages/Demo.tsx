import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRightLeft, RotateCcw } from "lucide-react";

const accounts = [
  { name: "Ayesha Khan", number: "G-1001", type: "Savings" },
  { name: "Ali Raza", number: "G-1002", type: "Current" },
];
const initial = [5000000, 12000000];
const currency = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const money = (cents: number) => currency.format(cents / 100);

export default function Demo({ saved = false }: { saved?: boolean }) {
  const { logout, user } = useAuth();
  const [loaded, setLoaded] = useState(!saved);
  const [busy, setBusy] = useState(false);
  const [balances, setBalances] = useState(initial);
  const [source, setSource] = useState(0);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<{ from: number; cents: number }[]>([]);
  const destination = 1 - source;

  useEffect(() => {
    if (!saved) return;
    const controller = new AbortController();
    api
      .get("/auth/practice", { signal: controller.signal })
      .then(({ data }) => {
        setBalances([data.savings, 17000000 - data.savings]);
        setHistory(data.activity);
        setLoaded(true);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Unable to load your balances. Please refresh.");
      });
    return () => controller.abort();
  }, [saved]);

  async function transfer(event: FormEvent) {
    event.preventDefault();
    const cents = Math.round(Number(amount) * 100);
    if (
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      cents <= 0 ||
      cents > balances[source]
    ) {
      setError(
        "Enter a positive amount within the available balance, with up to two decimal places.",
      );
      return;
    }
    if (saved) {
      setBusy(true);
      try {
        const { data } = await api.post("/auth/practice", {
          from: source,
          cents,
        });
        setBalances([data.savings, 17000000 - data.savings]);
        setHistory(data.activity);
        setError("");
        setAmount("");
      } catch {
        setError(
          "Unable to confirm the transfer. Refresh to check your balance.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    setBalances(
      balances.map(
        (value, index) => value + (index === source ? -cents : cents),
      ),
    );
    setHistory([{ from: source, cents }, ...history]);
    setError("");
    setAmount("");
  }

  return (
    <main className="bank-practice min-h-screen text-slate-900">
      <header className="bg-[#093f38] text-white">
        <div className="max-w-5xl mx-auto p-6 flex justify-between items-center">
          <h1 className="text-xl font-bold">Aurora Bank</h1>
          <Link
            to="/"
            onClick={saved ? logout : undefined}
            className="underline"
          >
            {saved ? "Sign out" : "Exit demo"}
          </Link>
        </div>
      </header>
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <h2 className="text-3xl font-bold">
          {saved ? user?.name + "’s practice account" : "Account demo"}
        </h2>
        <p className="text-slate-600">
          {saved
            ? "Use fictional funds to try a transfer. Your balances and last 50 transfers are saved."
            : "Try a transfer with fictional accounts. Changes stay in this tab and reset on refresh."}
        </p>
        {!loaded ? (
          <p role="status">{error || "Loading balances…"}</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {accounts.map((account, index) => (
                <article
                  key={account.number}
                  className="rounded-2xl text-white p-6"
                >
                  <h3 className="text-xl font-bold">{account.name}</h3>
                  <p className="text-emerald-100">
                    {account.type} · {account.number}
                  </p>
                  <p className="mt-6 text-2xl font-bold">
                    {money(balances[index])}
                  </p>
                </article>
              ))}
            </div>
            <form
              onSubmit={transfer}
              className="space-y-5 bg-white border rounded-2xl p-6"
            >
              <h3 className="font-bold text-xl">Transfer funds</h3>
              <div className="flex flex-wrap items-center gap-4">
                <span>From {accounts[source].name}</span>
                <button
                  type="button"
                  aria-label="Swap accounts"
                  onClick={() => {
                    setSource(destination);
                    setError("");
                  }}
                  className="rounded-full p-3 bg-emerald-100 text-emerald-800"
                >
                  <ArrowRightLeft size={18} />
                </button>
                <span>To {accounts[destination].name}</span>
              </div>
              <label className="block">
                Amount (PKR)
                <input
                  required
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="block mt-2 p-3 border rounded-lg w-full"
                />
              </label>
              {error && (
                <p role="alert" className="text-red-700">
                  {error}
                </p>
              )}
              <button
                disabled={busy}
                className="px-5 py-3 font-bold bg-[#093f38] text-white rounded-xl"
              >
                Simulate transfer
              </button>
            </form>
            <div className="flex justify-between">
              <h3 className="font-bold text-xl">Activity</h3>
              {!saved && (
                <button
                  className="flex items-center gap-2 text-emerald-700"
                  onClick={() => {
                    setBalances(initial);
                    setHistory([]);
                    setError("");
                    setAmount("");
                    setSource(0);
                  }}
                >
                  <RotateCcw size={16} />
                  Reset demo
                </button>
              )}
            </div>
            <div aria-live="polite">
              {!history.length && (
                <p>Your simulated transfers will appear here.</p>
              )}
              {history.map(({ from, cents }, index) => (
                <p key={history.length - index} className="py-3 border-b">
                  {accounts[from].name} → {accounts[1 - from].name} ·{" "}
                  {money(cents)}
                </p>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
