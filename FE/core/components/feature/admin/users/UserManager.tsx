"use client";

import React from "react";
import { RotateCcw, Plus, Search, X } from "lucide-react";
import { Button } from "@/core/components/ui/button";
import { Input } from "@/core/components/ui/input";
import { Card, CardContent } from "@/core/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/core/components/ui/select";
import { UserStatsCards } from "./UserStatsCards";
import { UsersDataGrid } from "./UsersDataGrid";
import { UserDialog } from "./UserDialog";
import { UserDetailDialog } from "./UserDetailDialog";
import { ConfirmDeleteUserDialog } from "./ConfirmDeleteUserDialog";
import {
  useUserManager,
  type UserRoleFilter,
  type UserStatusFilter,
} from "@/core/hooks/useUserManager";

export default function UserManager() {
  const {
    users,
    totalRows,
    loading,
    currentUserId,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    handleResetFilters,
    paginationModel,
    setPaginationModel,
    stats,
    // Add/Edit Dialog
    isDialogOpen,
    editingUser,
    isSubmitting,
    handleAdd,
    handleEdit,
    handleCloseDialog,
    handleSave,
    // Detail Dialog
    detailUser,
    setDetailUser,
    // Toggle Status
    togglingUserId,
    handleToggleStatus,
    // Delete Dialog
    isDeleteDialogOpen,
    userToDelete,
    handleDelete,
    handleCancelDelete,
    handleConfirmDelete,
    // Refresh
    refreshUsers,
  } = useUserManager();

  const hasActiveFilters =
    searchQuery.trim().length > 0 || roleFilter !== "ALL" || statusFilter !== "ALL";

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Quản Lý Người Dùng
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý tài khoản khách hàng, phân quyền quản trị viên và trạng thái hoạt động.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={refreshUsers}
            disabled={loading}
            className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
            title="Tải lại dữ liệu"
          >
            <RotateCcw
              className={`h-4 w-4 ${loading ? "animate-spin text-primary" : ""}`}
            />
            <span className="sr-only">Tải lại</span>
          </Button>
          <Button
            onClick={handleAdd}
            size="sm"
            className="rounded-xl gap-1.5 font-medium shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm người dùng</span>
          </Button>
        </div>
      </div>

      <UserStatsCards stats={stats} loading={loading} />

      <Card className="rounded-2xl border border-border/70 shadow-xs bg-card">
        <CardContent className="p-3.5">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md relative">
              <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên, số điện thoại hoặc ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-9 rounded-xl text-sm h-9 bg-muted/20"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-1 h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
                  title="Xóa tìm kiếm"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={roleFilter}
                onValueChange={(val) => setRoleFilter(val as UserRoleFilter)}
              >
                <SelectTrigger className="w-[155px] h-9 rounded-xl text-xs bg-muted/20">
                  <SelectValue placeholder="Vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả vai trò</SelectItem>
                  <SelectItem value="ADMIN">Quản trị viên</SelectItem>
                  <SelectItem value="USER">Khách hàng</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val as UserStatusFilter)}
              >
                <SelectTrigger className="w-[155px] h-9 rounded-xl text-xs bg-muted/20">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                  <SelectItem value="ACTIVE">Đang hoạt động</SelectItem>
                  <SelectItem value="LOCKED">Đã khóa</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 rounded-xl text-xs text-muted-foreground hover:text-foreground"
                >
                  Đặt lại
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <UsersDataGrid
        users={users}
        loading={loading}
        currentUserId={currentUserId}
        togglingUserId={togglingUserId}
        paginationModel={paginationModel}
        totalRows={totalRows}
        onPaginationModelChange={setPaginationModel}
        onViewDetail={setDetailUser}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />

      <UserDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        user={editingUser}
        currentUserId={currentUserId}
        onSave={handleSave}
        isSubmitting={isSubmitting}
      />

      <UserDetailDialog
        user={detailUser}
        onClose={() => setDetailUser(null)}
        onEdit={handleEdit}
      />

      <ConfirmDeleteUserDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCancelDelete}
        user={userToDelete}
        onConfirm={handleConfirmDelete}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
