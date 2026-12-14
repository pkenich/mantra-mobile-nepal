import { connection } from "next/server";
import { Suspense } from "react";
import { adminConfigured } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";

async function Login() {
  await connection();
  return <LoginForm configured={adminConfigured()} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}
