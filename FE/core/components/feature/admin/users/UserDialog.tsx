"use client";

import React, { useState, useEffect } from "react";
import { UserPlus, UserCog, Loader2, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/core/components/ui/dialog";
import { Button } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { Label } from "@/core/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import type { UserResponse, AdminUserPayload } from "@/core/lib/type";
import { isUserActive, isUserAdmin } from "@/core/hooks/useUserManager";

interface UserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserResponse | null;
  currentUserId: number | null;
  onSave: (payload: AdminUserPayload) => Promise<void>;
  isSubmitting: boolean;
}

export function UserDialog({
  isOpen,
  onClose,
  user,
  currentUserId,
  onSave,
  isSubmitting,
}: UserDialogProps) {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"USER" | "ADMIN">("USER");
  const [active, setActive] = useState<boolean>(true);
  const [error, setError] = useState("");

  const isEditing = Boolean(user);
  const isSelf = Boolean(user && currentUserId && user.userId === currentUserId);

  useEffect(() => {
    if (isOpen) {
      if (user) {
        setFullName(user.fullName || "");
        setPhoneNumber(user.phoneNumber || "");
        setPassword("");
        setRole(isUserAdmin(user) ? "ADMIN" : "USER");
        setActive(isUserActive(user));
      } else {
        setFullName("");
        setPhoneNumber("");
        setPassword("");
        setRole("USER");
        setActive(true);
      }
      setShowPassword(false);
      setError("");
    }
  }, [isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phoneNumber.trim();
    const trimmedPassword = password.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setError("Họ tên phải có ít nhất 2 ký tự");
      return;
    }

    if (!/^[0-9]{9,11}$/.test(trimmedPhone)) {
      setError("Số điện thoại không hợp lệ (cần 9–11 chữ số)");
      return;
    }

    if (!isEditing && trimmedPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (isEditing && trimmedPassword.length > 0 && trimmedPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    setError("");
    await onSave({
      fullName: trimmedName,
      phoneNumber: trimmedPhone,
      password: trimmedPassword || undefined,
      role,
      active,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isEditing ? (
                <UserCog className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                {isEditing ? "Chỉnh Sửa Người Dùng" : "Thêm Người Dùng Mới"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {isEditing
                  ? `Cập nhật thông tin tài khoản #${user?.userId}`
                  : "Tạo tài khoản mới và phân quyền truy cập trong hệ thống"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="user-fullname" className="text-xs font-semibold">
              Họ và tên <span className="text-destructive">*</span>
            </Label>
            <Input
              id="user-fullname"
              placeholder="Ví dụ: Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isSubmitting}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-phone" className="text-xs font-semibold">
              Số điện thoại <span className="text-destructive">*</span>
            </Label>
            <Input
              id="user-phone"
              placeholder="Ví dụ: 0912345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isSubmitting}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-password" className="text-xs font-semibold">
              {isEditing ? "Mật khẩu mới (để trống nếu không đổi)" : "Mật khẩu"}{" "}
              {!isEditing && <span className="text-destructive">*</span>}
            </Label>
            <div className="relative">
              <Input
                id="user-password"
                type={showPassword ? "text" : "password"}
                placeholder={isEditing ? "Nhập mật khẩu mới (tùy chọn)" : "Tối thiểu 6 ký tự"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="rounded-xl pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Vai trò</Label>
              <Select
                value={role}
                onValueChange={(val) => setRole(val as "USER" | "ADMIN")}
                disabled={isSubmitting || isSelf}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">Khách hàng (USER)</SelectItem>
                  <SelectItem value="ADMIN">Quản trị viên (ADMIN)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Trạng thái</Label>
              <Select
                value={active ? "ACTIVE" : "LOCKED"}
                onValueChange={(val) => setActive(val === "ACTIVE")}
                disabled={isSubmitting || isSelf}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Đang hoạt động</SelectItem>
                  <SelectItem value="LOCKED">Đã khóa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isSelf && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              Lưu ý: Bạn không thể tự thay đổi vai trò hoặc khóa tài khoản của chính mình.
            </p>
          )}

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive font-medium">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Hủy bỏ
            </Button>
            <Button type="submit" disabled={isSubmitting} className="rounded-xl gap-1.5">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? "Lưu thay đổi" : "Tạo tài khoản"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
