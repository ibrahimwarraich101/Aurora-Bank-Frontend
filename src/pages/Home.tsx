import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./public.css";

export function Brand() {
  return (
    <Link to="/" className="bank-brand">
      <img src="/rise.svg" alt="" width="41" height="36" />
      Aurora Bank
    </Link>
  );
}

const questions = [
  [
    "Is this a real bank?",
    "Aurora is a banking simulator. All balances and transactions are fictional. Never enter real account numbers or identity documents.",
  ],
  [
    "What happens when I sign up?",
    "You get a private pair of sample accounts to practice transfers. Sign back in to see your balances and the last 50 transfers.",
  ],
  [
    "Can I try it without an account?",
    "Yes. Guest mode gives you a temporary employee or administrator dashboard. You can also try a quick transfer in the browser demo.",
  ],
  [
    "How long does guest access last?",
    "Each guest session lasts two hours. Your sample data is isolated from other visitors and expires automatically.",
  ],
];

export default function Home() {
  const { user } = useAuth();
  const dashboard =
    user?.role === "practice"
      ? "/practice"
      : user?.role === "admin"
        ? "/admin"
        : user?.role === "guest"
          ? "/guest"
          : "/dashboard";
  return (
    <div className="bank-public">
      <main>
        <section className="bank-hero">
          <header className="bank-nav">
            <Brand />
            <nav aria-label="Explore">
              <a href="#explore">How it works</a>
              <Link to="/demo">Quick demo</Link>
              <a href="#faq">FAQs</a>
            </nav>
            <div className="bank-actions">
              {user ? (
                <Link className="bank-btn" to={dashboard}>
                  Dashboard <ArrowUpRight />
                </Link>
              ) : (
                <>
                  <Link to="/login">Sign in</Link>
                  <Link to="/signup" className="bank-btn">
                    Sign up <ArrowUpRight />
                  </Link>
                </>
              )}
            </div>
          </header>
          <div className="bank-intro">
            <h1>
              Banking at
              <br />
              <em>your own pace.</em>
            </h1>
            <p>
              Practice everyday banking with fictional funds. Manage accounts,
              make transfers and see how a bank works from the inside.
            </p>
            <div className="bank-ctas">
              <Link className="bank-btn" to={user ? dashboard : "/signup"}>
                {user ? "My dashboard" : "Create account"} <ArrowUpRight />
              </Link>
              <Link className="bank-btn outline" to="/guest-mode">
                Try guest mode
              </Link>
            </div>
          </div>
          <a className="bank-scroll" href="#explore">
            <ArrowDown size={17} /> Scroll to explore
          </a>
        </section>
        <section id="explore" className="bank-section">
          <h2>Choose your side of the counter.</h2>
          <div className="bank-options">
            <article>
              <small>01 / Personal</small>
              <h3>Practice with your own accounts</h3>
              <p>
                Start with Rs 170,000 in sample funds across savings and current
                accounts. Your transfer history stays with you.
              </p>
              <Link to={user ? dashboard : "/signup"}>
                {user ? "My dashboard" : "Sign up"} <ArrowUpRight />
              </Link>
            </article>
            <article>
              <small>02 / Staff</small>
              <h3>Step into a branch</h3>
              <p>
                Open a customer account as an employee or review transaction
                reports as an administrator. Each visit starts with fresh sample
                data.
              </p>
              <Link to="/guest-mode">
                Try guest mode <ArrowUpRight />
              </Link>
            </article>
          </div>
        </section>
        <section id="faq" className="bank-section bank-faq">
          <h2>Common questions</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={21} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <span>Banking simulator · No real money</span>
        <Link to="/login">Sign in ↗</Link>
      </footer>
    </div>
  );
}
