"use client";

import React, { useMemo } from "react";
import {
  Eye,
  Pencil,
  Trash2,
  Lock,
  Unlock,
  ShieldCheck,
  User as UserIcon,
  Phone,
  ShoppingBag,
  Users,
  Loader2,
} from "lucide-react";
import { Badge } from "@/core/components/ui/badge";
import { Button } from "@/core/components/ui/button";
import { Avatar, AvatarFallback } from "@/core/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/core/components/ui/tooltip";
import AdminDataTable, {
  TableColumn,
  PaginationModel,
} from "@/core/components/feature/admin/common/AdminDataTable";
import type { UserResponse } from "@/core/lib/type";
import { isUserActive, isUserAdmin } from "@/core/hooks/useUserManager";

interface UsersDataGridProps {
  users: UserResponse[];
  loading: boolean;
  currentUserId: number | null;
  togglingUserId: number | null;
  paginationModel: PaginationModel;
  totalRows: number;
  onPaginationModelChange: (newModel: PaginationModel) => void;
  onViewDetail: (user: UserResponse) => void;
  onEdit: (user: UserResponse) => void;
  onToggleStatus: (user: UserResponse) => void;
  onDelete: (user: UserResponse) => void;
}

export function UsersDataGrid({
  users,
  loading,
  currentUserId,
  togglingUserId,
  paginationModel,
  totalRows,
  onPaginationModelChange,
  onViewDetail,
  onEdit,
  onToggleStatus,
  onDelete,
}: UsersDataGridProps) {
  const columns: TableColumn<UserResponse>[] = useMemo(
    () => [
      {
        key: "userId",
        header: "ID",
        headClassName: "w-[70px]",
        render: (item: UserResponse) => (
          <span className="font-mono text-xs font-bold text-primary">
            #{item.userId}
          </span>
        ),
      },
      {
        key: "fullName",
        header: "Người dùng",
        headClassName: "min-w-[220px]",
        render: (item: UserResponse) => {
          const isSelf = currentUserId !== null && item.userId === currentUserId;
          const initial = (item.fullName || "U").trim().charAt(0).toUpperCase();
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border border-border/60 shrink-0">
                <AvatarFallback
                  className={
                    isUserAdmin(item)
                      ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold text-xs"
                      : "bg-primary/10 text-primary font-bold text-xs"
                  }
                >
                  {initial}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-foreground truncate">
                    {item.fullName || "Chưa cập nhật"}
                  </span>
                  {isSelf && (
                    <Badge
                      variant="secondary"
                      className="px-1.5 py-0 text-[10px] font-semibold bg-primary/10 text-primary rounded-md"
                    >
                      Bạn
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3 shrink-0" />
                  {item.phoneNumber || "Chưa có SĐT"}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        key: "roles",
        header: "Vai trò",
        headClassName: "w-[140px]",
        render: (item: UserResponse) => {
          const admin = isUserAdmin(item);
          return admin ? (
            <Badge
              variant="secondary"
              className="gap-1 px-2.5 py-0.5 font-medium rounded-lg bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>ADMIN</span>
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="gap-1 px-2.5 py-0.5 font-medium rounded-lg text-muted-foreground"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>USER</span>
            </Badge>
          );
        },
      },
      {
        key: "oauthProvider",
        header: "Đăng nhập",
        headClassName: "w-[120px]",
        render: (item: UserResponse) => {
          const provider = item.oauthProvider?.toLowerCase();
          if (provider === "google") {
            return (
              <Badge
                variant="outline"
                className="px-2 py-0.5 text-xs rounded-lg border-blue-500/30 text-blue-600 bg-blue-500/5"
              >
                Google
              </Badge>
            );
          }
          if (provider === "facebook") {
            return (
              <Badge
                variant="outline"
                className="px-2 py-0.5 text-xs rounded-lg border-indigo-500/30 text-indigo-600 bg-indigo-500/5"
              >
                Facebook
              </Badge>
            );
          }
          return (
            <span className="text-xs text-muted-foreground">Số điện thoại</span>
          );
        },
      },
      {
        key: "totalOrders",
        header: "Đơn hàng",
        headClassName: "w-[120px]",
        render: (item: UserResponse) => {
          const count = item.totalOrders ?? 0;
          return (
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{count} đơn</span>
            </div>
          );
        },
      },
      {
        key: "status",
        header: "Trạng thái",
        headClassName: "w-[140px]",
        render: (item: UserResponse) => {
          const active = isUserActive(item);
          return active ? (
            <Badge
              variant="secondary"
              className="gap-1.5 px-2.5 py-0.5 font-medium rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Hoạt động
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="gap-1.5 px-2.5 py-0.5 font-medium rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              Đã khóa
            </Badge>
          );
        },
      },
      {
        key: "actions",
        header: "Thao tác",
        headClassName: "w-[165px] text-right",
        className: "text-right",
        render: (item: UserResponse) => {
          const active = isUserActive(item);
          const isSelf = currentUserId !== null && item.userId === currentUserId;
          const isToggling = togglingUserId === item.userId;

          return (
            <TooltipProvider delayDuration={150}>
              <div className="flex items-center justify-end gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewDetail(item);
                      }}
                      className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                    >
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">Xem chi tiết</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Xem chi tiết</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(item);
                      }}
                      className="h-8 w-8 rounded-lg text-primary hover:text-primary hover:bg-primary/10"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Chỉnh sửa</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Chỉnh sửa tài khoản</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={isSelf || isToggling}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStatus(item);
                      }}
                      className={
                        active
                          ? "h-8 w-8 rounded-lg text-amber-600 hover:text-amber-600 hover:bg-amber-500/10"
                          : "h-8 w-8 rounded-lg text-emerald-600 hover:text-emerald-600 hover:bg-emerald-500/10"
                      }
                    >
                      {isToggling ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : active ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                      <span className="sr-only">
                        {active ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {isSelf
                      ? "Không thể tự khóa tài khoản"
                      : active
                      ? "Khóa tài khoản"
                      : "Mở khóa tài khoản"}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={isSelf}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item);
                      }}
                      className="h-8 w-8 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Xóa</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {isSelf ? "Không thể tự xóa tài khoản" : "Xóa người dùng"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
          );
        },
      },
    ],
    [currentUserId, togglingUserId, onViewDetail, onEdit, onToggleStatus, onDelete]
  );

  return (
    <AdminDataTable
      data={users}
      columns={columns}
      keyExtractor={(item) => item.userId}
      loading={loading}
      totalRows={totalRows}
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      onRowClick={onViewDetail}
      emptyMessage="Không tìm thấy người dùng nào phù hợp với bộ lọc."
      emptyIcon={<Users className="h-10 w-10 text-muted-foreground/40" />}
      itemName="người dùng"
      pageSizeOptions={[5, 10, 20, 50]}
    />
  );
}
