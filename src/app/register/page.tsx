"use client";
import { useActionState } from "react";
import Link from "next/link";
import { handleUserSubmit } from "@/utils/handleUserSubmit";
export default function Register() {
  const [state, action, pending] = useActionState(handleUserSubmit, { error: "" });
  return <main className="min-h-screen bg-red-500 p-6 text-white"><h1 className="text-center text-2xl font-bold">Crear cuenta</h1>
    <form action={action} className="mx-auto mt-6 flex max-w-xs flex-col gap-3">
      <label htmlFor="name">Nombre</label><input className="rounded-lg p-2 text-black" id="name" name="name" required autoComplete="name" />
      <label htmlFor="email">Email</label><input className="rounded-lg p-2 text-black" id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="password">Contraseña</label><input className="rounded-lg p-2 text-black" id="password" name="password" type="password" required autoComplete="new-password" />
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending} className="mt-4 rounded-full bg-white p-3 font-bold text-red-600">{pending ? "Registrando…" : "Registrarme"}</button>
      <Link className="text-center underline" href="/login">Ingresar</Link>
    </form></main>;
}
