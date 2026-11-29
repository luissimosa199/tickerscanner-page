import { cookies } from "next/headers";
import Link from "next/link";
import React from "react";

const LoginLink = async () => {
  const cookieStore = await cookies();
  const isLogged = cookieStore.has("token");

  return (
    <Link
      href={isLogged ? "/dashboard" : "/login"}
      className="text-gray-200 font-semibold"
    >
      {isLogged ? "Mis tickets" : "Ingresar"}
    </Link>
  );
};

export default LoginLink;
