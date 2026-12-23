import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useRecaptcha } from "../hooks/useRecaptcha";
import api from "../services/api";
import { Brand } from "./Home";

const screens = {
  login: ["Welcome back", "Sign in with your username or email.", "Sign in"],
  signup: [
    "Create your account",
    "Save your own practice balances and transfer history. All funds are fictional.",
    "Create account",
  ],
  forgot: [
    "Reset your password",
    "Enter the email linked to your account.",
    "Send reset link",
  ],
  guest: [
    "Choose a guest role",
    "Explore a private set of sample records for two hours. No account needed.",
    "",
  ],
};

export default function Login({
  mode = "login",
}: {
  mode?: keyof typeof screens;
}) {
  const [title, description, action] = screens[mode];
  const signup = mode === "signup",
    forgot = mode === "forgot",
    login = mode === "login";
  const navigate = useNavigate();
  const auth = useAuth();
  const verify = useRecaptcha();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const role = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
      "value",
    );
    const email = String(form.get("email") || "").trim();
    const password = form.get("password");
    setError("");
    setBusy(true);
    try {
      const recaptchaToken = await verify(
        {
          login: "login",
          signup: "register",
          forgot: "forgot_password",
          guest: "guest_login",
        }[mode],
      );
      if (forgot) {
        await api.post("/auth/forgot-password", { email, recaptchaToken });
        setSuccess(
          "If your account is active, check your inbox for a reset link.",
        );
      } else if (signup) {
        await api.post("/auth/register", {
          name: form.get("name"),
          email,
          password,
          recaptchaToken,
        });
        setSuccess(
          "Your practice account is ready. Sign in to start your first transfer.",
        );
      } else {
        const { data } = login
          ? await api.post("/auth/login", { email, password, recaptchaToken })
          : await api.post("/auth/guest", { role, recaptchaToken });
        auth.login(data.token, data.user, form.has("remember"));
        const home: Record<string, string> = {
          admin: "/admin",
          employee: "/dashboard",
          practice: "/practice",
          guest: "/guest",
        };
        navigate(home[data.user.role] || "/", { replace: true });
      }
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error
        : null;
      setError(
        message ||
          "Could not complete verification. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="bank-public bank-auth">
      <aside>
        <Brand />
      </aside>
      <section>
        <Link className="bank-back" to="/">
          <ArrowLeft size={17} /> Back to home
        </Link>
        <div className="bank-form">
          <h1>{title}</h1>
          {success ? (
            <div role="status">
              <p>{success}</p>
              <Link className="bank-btn" to="/login">
                Sign in <ArrowUpRight />
              </Link>
            </div>
          ) : (
            <>
              <p>{description}</p>
              <form onSubmit={submit}>
                {mode === "guest" ? (
                  <>
                    <button
                      disabled={busy}
                      className="bank-role"
                      value="employee"
                    >
                      <BriefcaseBusiness />
                      <span>
                        Explore as Employee
                        <small>Manage customers, accounts and transfers</small>
                      </span>
                      <ArrowUpRight />
                    </button>
                    <button disabled={busy} className="bank-role" value="admin">
                      <ShieldCheck />
                      <span>
                        Explore as Admin
                        <small>
                          Review staff activity, balances and reports
                        </small>
                      </span>
                      <ArrowUpRight />
                    </button>
                    {busy && (
                      <p role="status">Preparing your guest workspace…</p>
                    )}
                    <Link className="bank-textlink" to="/demo">
                      Open sample account demo
                    </Link>
                  </>
                ) : (
                  <>
                    {signup && (
                      <label>
                        Display name
                        <input
                          name="name"
                          autoComplete="nickname"
                          maxLength={80}
                          required
                          placeholder="Your name"
                        />
                      </label>
                    )}
                    <label>
                      {login ? "Username or email" : "Email address"}
                      <input
                        type={login ? "text" : "email"}
                        name="email"
                        autoComplete={login ? "username" : "email"}
                        required
                        maxLength={254}
                        placeholder={
                          login
                            ? "username or email@example.com"
                            : "name@example.com"
                        }
                      />
                    </label>
                    {!forgot && (
                      <div className="bank-field">
                        <label>
                          Password
                          <input
                            name="password"
                            required
                            type={visible ? "text" : "password"}
                            minLength={signup ? 12 : 1}
                            autoComplete={
                              signup ? "new-password" : "current-password"
                            }
                            placeholder={
                              signup
                                ? "At least 12 characters"
                                : "Enter your password"
                            }
                          />
                        </label>
                        <button
                          type="button"
                          aria-label={
                            visible ? "Hide password" : "Show password"
                          }
                          onClick={() => setVisible(!visible)}
                        >
                          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                      </div>
                    )}
                    {login && (
                      <div className="bank-remember">
                        <label>
                          <input type="checkbox" name="remember" /> Remember for
                          8 hours
                        </label>
                        <Link to="/forgot-password">Forgot password?</Link>
                      </div>
                    )}
                    <button className="bank-btn" disabled={busy}>
                      {busy ? "Please wait…" : action} <ArrowUpRight />
                    </button>
                  </>
                )}
                {error && <p role="alert">{error}</p>}
              </form>
              {login && (
                <Link className="bank-btn outline" to="/guest-mode">
                  Try Guest Mode
                </Link>
              )}
              <p className="bank-switch">
                {login ? (
                  <>
                    New to Aurora? <Link to="/signup">Sign up</Link>
                  </>
                ) : (
                  <Link to="/login">Back to sign in</Link>
                )}
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
