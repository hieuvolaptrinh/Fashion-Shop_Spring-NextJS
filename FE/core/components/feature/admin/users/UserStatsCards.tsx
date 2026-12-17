"use client";

import React from "react";
import { Users, UserCheck, UserX, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/core/components/ui/card";
import { Skeleton } from "@/core/components/ui/skeleton";

interface UserStatsCardsProps {
  stats: {
    total: number;
    activeCount: number;
    lockedCount: number;
    adminCount: number;
  };
  loading?: boolean;
}

export function UserStatsCards({ stats, loading = false }: UserStatsCardsProps) {
  const cards = [
    {
      title: "Tổng người dùng",
      value: stats.total,
      suffix: "tài khoản",
      icon: Users,
      iconClass: "bg-primary/10 text-primary",
      description: "Tất cả tài khoản đã đăng ký trong hệ thống",
    },
    {
      title: "Đang hoạt động",
      value: stats.activeCount,
      suffix: "tài khoản",
      icon: UserCheck,
      iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      description: "Tài khoản được phép đăng nhập và mua sắm",
    },
    {
      title: "Đang bị khóa",
      value: stats.lockedCount,
      suffix: "tài khoản",
      icon: UserX,
      iconClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      description: "Tài khoản tạm ngưng hoặc chưa kích hoạt",
    },
    {
      title: "Quản trị viên",
      value: stats.adminCount,
      suffix: "admin",
      icon: ShieldCheck,
      iconClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      description: "Tài khoản có quyền truy cập trang quản trị",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card
            key={index}
            className="rounded-2xl border border-border/70 shadow-xs hover:shadow-md transition-shadow bg-card"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold tracking-tight text-foreground">
                    {card.value}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">
                    {card.suffix}
                  </span>
                </div>
              )}
              <p className="mt-1 text-[11px] text-muted-foreground truncate">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
