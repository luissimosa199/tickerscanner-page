import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function requireToken() {
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  return token;
}
