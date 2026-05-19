"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, MessageCircle, Unlink } from "lucide-react";
import {
  getTelegramStatusAction,
  getTelegramConnectUrlAction,
  disconnectTelegramAction,
} from "@/app/actions/telegram.actions";
import { Button } from "@/components/ui/button";
import type { TelegramStatus } from "@/types/api";

interface TelegramSectionProps {
  initialStatus: TelegramStatus | null;
}

export function TelegramSection({ initialStatus }: TelegramSectionProps) {
  const [status, setStatus] = useState<TelegramStatus>(
    initialStatus ?? { connected: false, chat_id: null },
  );
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPolling = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    pollRef.current = null;
    timeoutRef.current = null;
  };

  useEffect(() => stopPolling, []);

  const startPolling = () => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      const s = await getTelegramStatusAction();
      console.log({s})
      if (!s) return;
      setStatus(s);
      if (s.connected) {
        stopPolling();
        setIsConnecting(false);
      }
    }, 3_000);

    // Stop after 10 minutes (token expires)
    timeoutRef.current = setTimeout(() => {
      stopPolling();
      setIsConnecting(false);
    }, 10 * 60 * 1000);
  };

  const handleConnect = async () => {
    setError(null);
    setIsConnecting(true);
    const url = await getTelegramConnectUrlAction();
    console.log({url})
    if (!url) {
      setError("Could not get the Telegram connect link. Please try again.");
      setIsConnecting(false);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    startPolling();
  };

  const handleDisconnect = async () => {
    setError(null);
    setIsDisconnecting(true);
    const result = await disconnectTelegramAction();
    if (result.success) {
      setStatus({ connected: false, chat_id: null });
    } else {
      setError(result.error ?? "Failed to disconnect.");
    }
    setIsDisconnecting(false);
  };

  return (
    <section className="rounded-xl border border-border bg-card p-6 space-y-4">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-base font-semibold text-foreground">Telegram Alerts</h2>
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {status.connected ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-green-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Connected
              {status.chat_id && (
                <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                  (chat {status.chat_id})
                </span>
              )}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            You&apos;ll receive alerts when any of your monitors goes down or recovers.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDisconnect}
            disabled={isDisconnecting}
          >
            {isDisconnecting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Unlink className="mr-2 h-4 w-4" />
            )}
            Disconnect
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Connect your Telegram account to receive instant alerts when a monitor goes down.
          </p>
          {isConnecting ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-amber-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Waiting for you to start the bot in Telegram…
              </div>
              <p className="text-xs text-muted-foreground">
                Open the link in Telegram and press <strong>Start</strong>. This page will update
                automatically.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  stopPolling();
                  setIsConnecting(false);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={handleConnect}>
              <MessageCircle className="mr-2 h-4 w-4" />
              Connect Telegram
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
