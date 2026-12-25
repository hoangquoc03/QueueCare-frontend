import type { Metadata } from "next";
import { RegisterPage } from "@/components/auth/register-page";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản | QUEUECARE",
  description: "Đăng ký tài khoản bệnh nhân QUEUECARE.",
};

export default function RegisterRoute() {
  return <RegisterPage />;
}
