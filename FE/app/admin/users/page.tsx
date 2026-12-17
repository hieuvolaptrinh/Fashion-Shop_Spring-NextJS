import type { Metadata } from "next";
import UserManager from "@/core/components/feature/admin/users/UserManager";

export const metadata: Metadata = {
  title: "Quản lý người dùng | Admin Fashion Shop",
  description: "Trang quản lý tài khoản người dùng và phân quyền trong hệ thống",
};

export default function UsersPage() {
  return <UserManager />;
}
