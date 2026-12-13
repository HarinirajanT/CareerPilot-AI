"use client";

import { FormEvent, useState } from "react";
import { api, token } from "@/lib/api";

export default function AuthForm({ startWithRegister, onDone }: { startWithRegister: boolean; onDone: () => void }) {
  const [register, setRegister] = useState(startWithRegister);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const result = await api<{ token: string }>(register ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(fields),
      });
      token.set(result.token);
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
      <div>
        <h1 className="text-2xl font-bold">{register ? "Create your account" : "Welcome back"}</h1>
        <p className="text-slate-600">{register ? "It only takes a minute." : "Log in to continue."}</p>
      </div>
      <label className="block text-sm font-medium">
        Email
        <input className="input mt-1" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input className="input mt-1" name="password" type={show ? "text" : "password"} minLength={8}
          autoComplete={register ? "new-password" : "current-password"} required />
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password
      </label>
      {register && (
        <label className="block text-sm font-medium">
          Invite code <span className="font-normal text-slate-500">(only if you were given one)</span>
          <input className="input mt-1" name="signup_code" />
        </label>
      )}
      {error && <p role="alert" className="alert">{error}</p>}
      <button className="btn w-full" disabled={busy}>
        {busy ? "Please wait..." : register ? "Sign up" : "Log in"}
      </button>
      <p className="text-center text-sm">
        <button type="button" className="text-altitude underline"
          onClick={() => { setRegister(!register); setError(""); }}>
          {register ? "I already have an account" : "New here? Create an account"}
        </button>
      </p>
    </form>
  );
}
