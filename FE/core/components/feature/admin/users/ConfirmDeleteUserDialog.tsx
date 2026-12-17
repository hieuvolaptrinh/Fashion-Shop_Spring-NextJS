"use client";

import React from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/core/components/ui/dialog";
import { Button } from "@/core/components/ui/button";
import type { UserResponse } from "@/core/lib/type";

interface ConfirmDeleteUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserResponse | null;
  onConfirm: () => Promise<void>;
  isSubmitting: boolean;
}

export function ConfirmDeleteUserDialog({
  isOpen,
  onClose,
  user,
  onConfirm,
  isSubmitting,
}: ConfirmDeleteUserDialogProps) {
  if (!user) return null;

  const totalOrders = user.totalOrders ?? 0;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !isSubmitting && onClose()}
    >
      <DialogContent className="sm:max-w-[430px] rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground">
                Xác Nhận Xóa Người Dùng
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Hành động này không thể hoàn tác.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-2 text-sm text-foreground">
          <p>
            Bạn có chắc chắn muốn xóa tài khoản{" "}
            <strong className="text-destructive font-semibold">
              &quot;{user.fullName}&quot;
            </strong>{" "}
            (SĐT: {user.phoneNumber}, ID: #{user.userId})?
          </p>

          {totalOrders > 0 ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300 space-y-1">
              <div className="font-semibold">
                Người dùng này đã có {totalOrders} đơn hàng
              </div>
              <p className="leading-relaxed opacity-95">
                Hệ thống không cho phép xóa tài khoản đã phát sinh đơn hàng để
                bảo toàn lịch sử giao dịch. Bạn nên sử dụng chức năng{" "}
                <strong>Khóa tài khoản</strong> thay vì xóa.
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Giỏ hàng, địa chỉ và bình luận (nếu có) của người dùng này sẽ bị
              xóa vĩnh viễn.
            </p>
          )}
        </div>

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
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isSubmitting || totalOrders > 0}
            className="rounded-xl gap-1.5"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span>Xóa tài khoản</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
