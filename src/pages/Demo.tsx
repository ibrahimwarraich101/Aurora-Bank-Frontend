import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRightLeft, RotateCcw } from "lucide-react";

const accounts = [
  { name: "Ayesha Khan", number: "G-1001", type: "Savings" },
  { name: "Ali Raza", number: "G-1002", type: "Current" },
];
const initial = [5000000, 12000000];
const currency = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (cents: number) => currency.format(cents / 100);

// This public sandbox never opens an authenticated session or calls the bank API.
export default function Demo() {
  const [balances, setBalances] = useState(initial);
  const [source, setSource] = useState(0);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<{ from: number; cents: number }[]>([]);
  const destination = 1 - source;

  function transfer(event: FormEvent) {
    event.preventDefault();
    const cents = Math.round(Number(amount) * 100);
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || cents <= 0 || cents > balances[source]) {
      setError("Enter a positive amount within the available balance, with up to two decimal places.");
      return;
    }
    setBalances(balances.map((value, index) => value + (index === source ? -cents : cents)));
    setHistory([{ from: source, cents }, ...history]);
    setError("");
    setAmount("");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-indigo-950 text-white">
        <div className="max-w-5xl mx-auto p-6 flex justify-between items-center">
          <h1 className="text-xl font-bold">Aurora Bank</h1>
          <Link to="/login" className="underline">Exit demo</Link>
        </div>
      </header>
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <h2 className="text-3xl font-bold">Account demo</h2>
        <p className="text-slate-600">Try a transfer with fictional accounts. Changes stay in this tab and reset on refresh.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {accounts.map((account, index) => (
            <section key={account.number} className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-900 text-white p-6">
              <h3 className="text-xl font-bold">{account.name}</h3>
              <p className="text-indigo-100">{account.type} · {account.number}</p>
              <p className="mt-6 text-2xl font-bold">{money(balances[index])}</p>
            </section>
          ))}
        </div>
        <form onSubmit={transfer} className="space-y-5 bg-white border rounded-2xl p-6">
          <h3 className="font-bold text-xl">Transfer funds</h3>
          <div className="flex flex-wrap items-center gap-4">
            <span>From {accounts[source].name}</span>
            <button type="button" aria-label="Swap accounts" onClick={() => { setSource(destination); setError(""); }}
              className="rounded-full p-3 bg-indigo-100 text-indigo-800"><ArrowRightLeft size={18} /></button>
            <span>To {accounts[destination].name}</span>
          </div>
          <label className="block">Amount (PKR)
            <input required inputMode="decimal" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)}
              className="block mt-2 p-3 border rounded-lg w-full" />
          </label>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button className="px-5 py-3 font-bold bg-indigo-700 text-white rounded-xl">Simulate transfer</button>
        </form>
        <div className="flex justify-between">
          <h3 className="font-bold text-xl">Activity</h3>
          <button className="flex items-center gap-2 text-indigo-700" onClick={() => {
            setBalances(initial); setHistory([]); setError(""); setAmount(""); setSource(0);
          }}><RotateCcw size={16} />Reset demo</button>
        </div>
        <div aria-live="polite">
          {!history.length && <p>Your simulated transfers will appear here.</p>}
          {history.map(({ from, cents }, index) => <p key={history.length-index} className="py-3 border-b">
            {accounts[from].name} → {accounts[1-from].name} · {money(cents)}
          </p>)}
        </div>
      </div>
    </main>
  );
}
