"use client";

import React from "react";
import {
  Phone,
  ShieldCheck,
  User as UserIcon,
  MapPin,
  ShoppingBag,
  Globe,
  Pencil,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/core/components/ui/dialog";
import { Badge } from "@/core/components/ui/badge";
import { Button } from "@/core/components/ui/button";
import { Avatar, AvatarFallback } from "@/core/components/ui/avatar";
import { Separator } from "@/core/components/ui/separator";
import type { UserResponse } from "@/core/lib/type";
import { isUserActive, isUserAdmin } from "@/core/hooks/useUserManager";

interface UserDetailDialogProps {
  user: UserResponse | null;
  onClose: () => void;
  onEdit: (user: UserResponse) => void;
}

export function UserDetailDialog({
  user,
  onClose,
  onEdit,
}: UserDetailDialogProps) {
  if (!user) return null;

  const active = isUserActive(user);
  const admin = isUserAdmin(user);
  const addresses = user.listAddress ?? [];
  const initial = (user.fullName || "U").trim().charAt(0).toUpperCase();

  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border border-border/60">
              <AvatarFallback
                className={
                  admin
                    ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold text-base"
                    : "bg-primary/10 text-primary font-bold text-base"
                }
              >
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold text-foreground truncate">
                {user.fullName || "Chưa cập nhật"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                <span className="font-mono font-semibold text-primary">
                  ID #{user.userId}
                </span>
                <span>•</span>
                <span>{admin ? "Quản trị viên" : "Khách hàng"}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                Số điện thoại
              </span>
              <p className="text-sm font-semibold text-foreground">
                {user.phoneNumber || "Chưa có"}
              </p>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                <ShoppingBag className="h-3.5 w-3.5" />
                Tổng đơn hàng
              </span>
              <p className="text-sm font-semibold text-foreground">
                {user.totalOrders ?? 0} đơn hàng
              </p>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-1.5">
              <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                {admin ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <UserIcon className="h-3.5 w-3.5" />
                )}
                Vai trò & Trạng thái
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className={
                    admin
                      ? "text-[11px] rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-300"
                      : "text-[11px] rounded-md"
                  }
                >
                  {admin ? "ADMIN" : "USER"}
                </Badge>
                <Badge
                  variant="secondary"
                  className={
                    active
                      ? "text-[11px] rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "text-[11px] rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }
                >
                  {active ? "Hoạt động" : "Đã khóa"}
                </Badge>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" />
                Phương thức đăng nhập
              </span>
              <p className="text-sm font-semibold text-foreground capitalize">
                {user.oauthProvider || "Tài khoản SĐT"}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Sổ địa chỉ ({addresses.length})
              </span>
            </div>

            {addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                Người dùng này chưa lưu địa chỉ giao hàng nào.
              </div>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {addresses.map((addr) => {
                  const fullAddress = [
                    addr.addressName,
                    addr.wardName,
                    addr.districtName,
                    addr.provinceName,
                  ]
                    .filter(Boolean)
                    .join(", ");
                  return (
                    <div
                      key={addr.addressId}
                      className="rounded-xl border border-border/60 bg-background px-3 py-2 text-xs text-foreground"
                    >
                      {fullAddress || "Địa chỉ chưa đầy đủ"}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Đóng
          </Button>
          <Button
            onClick={() => {
              onClose();
              onEdit(user);
            }}
            className="rounded-xl gap-1.5"
          >
            <Pencil className="h-4 w-4" />
            <span>Chỉnh sửa</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
