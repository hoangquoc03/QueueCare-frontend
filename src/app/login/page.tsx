import type { Metadata } from "next";
import { LoginPage } from "@/components/auth/login-page";

export const metadata: Metadata = {
  title: "Đăng nhập | QUEUECARE",
  description: "Đăng nhập chung cho tài khoản bệnh nhân và quản trị QUEUECARE.",
};

export default function LoginRoute() {
  return <LoginPage />;
}
