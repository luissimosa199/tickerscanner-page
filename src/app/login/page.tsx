"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/utils/login";
export default function Login() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return <main className="min-h-screen bg-red-500 p-6 text-white"><h1 className="text-center text-2xl font-bold">Ingresá tus datos</h1>
    <form action={action} className="mx-auto mt-6 flex max-w-xs flex-col gap-3">
      <label htmlFor="email">Email</label><input className="rounded-lg p-2 text-black" id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="password">Contraseña</label><input className="rounded-lg p-2 text-black" id="password" name="password" type="password" required autoComplete="current-password" />
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending} className="mt-4 rounded-full bg-white p-3 font-bold text-red-600">{pending ? "Ingresando…" : "Ingresar"}</button>
      <Link className="text-center underline" href="/register">Registrarme</Link>
    </form></main>;
}
