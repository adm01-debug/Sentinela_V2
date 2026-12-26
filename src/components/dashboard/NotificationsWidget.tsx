import * as React from "react";
import { useState, useEffect } from "react";
import { Bell, X, Check, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  timestamp: Date;
  read: boolean;
  link?: string;
}

export function NotificationsWidget({
  notifications,
  onMarkRead,
  onDismiss,
  className,
}: {
  notifications: Notification[];
  onMarkRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
  className?: string;
}) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setNow(Date.now()), 0);
    return () => clearTimeout(id);
  }, []);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const typeColors = {
    info: "bg-blue-100 text-blue-800 border-blue-200",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
    success: "bg-green-100 text-green-800 border-green-200",
    error: "bg-red-100 text-red-800 border-red-200",
  };
  const formatTime = (d: Date) => {
    const diff = now ? now - d.getTime() : 0;
    if (diff < 60000) return "Agora";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}min`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return d.toLocaleDateString("pt-BR");
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificações{" "}
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[280px] overflow-y-auto">
          <div className="space-y-2">
            {notifications.length === 0 && (
              <p className="text-muted-foreground py-8 text-center text-sm">Nenhuma notificação</p>
            )}
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-lg border p-3 ${typeColors[n.type]} ${!n.read ? "ring-primary/20 ring-2" : "opacity-75"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="mt-1 text-xs opacity-80">{n.message}</p>
                  </div>
                  <div className="flex gap-1">
                    {!n.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => onMarkRead?.(n.id)}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => onDismiss?.(n.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs opacity-60">{formatTime(n.timestamp)}</span>
                  {n.link && (
                    <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                      <ExternalLink className="mr-1 h-3 w-3" />
                      Ver
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
export default NotificationsWidget;
