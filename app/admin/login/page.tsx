import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminState } from "@/src/server/admin";
import LoginForm from "@/src/admin/LoginForm";
import { Loading } from "@/src/admin/Frame";
import a from "@/src/admin/admin.module.css";

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Login />
    </Suspense>
  );
}

async function Login() {
  const st = await getAdminState();
  if (st.kind === "admin") redirect("/admin");
  return (
    <div className={a.loginWrap}>
      <LoginForm />
    </div>
  );
}
