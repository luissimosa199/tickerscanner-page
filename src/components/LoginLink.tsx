import { cookies } from "next/headers";
import Link from "next/link";
import { logout } from "@/utils/login";
export default async function LoginLink() {
  const signedIn = Boolean((await cookies()).get("token")?.value);
  return <nav className="flex flex-wrap items-center justify-center gap-4 bg-red-700 p-3 text-sm font-semibold text-white" aria-label="Navegación">
    {signedIn ? <><Link href="/dashboard">Mis tickets</Link><Link href="/stats">Estadísticas</Link><Link href="/scan">Escanear</Link><form action={logout}><button type="submit">Cerrar sesión</button></form></> : <><Link href="/login">Ingresar</Link><Link href="/register">Registrarme</Link></>}
  </nav>;
}
