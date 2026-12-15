import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  RefreshCw,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { authQueryKeys } from "@/shared/api/query-keys";
import { t } from "@/shared/i18n/uz";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { useCreateTelegramLinkMutation } from "../queries";

type Props = {
  telegramLinked: boolean;
};

export function TelegramLinkCard({ telegramLinked }: Props) {
  const queryClient = useQueryClient();
  const linkMutation = useCreateTelegramLinkMutation();
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const shouldWatchFocus = !telegramLinked || Boolean(generatedLink);

  useEffect(() => {
    if (!shouldWatchFocus) {
      return;
    }

    const refetchAuthMe = () => {
      void queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refetchAuthMe();
      }
    };

    window.addEventListener("focus", refetchAuthMe);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", refetchAuthMe);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [queryClient, shouldWatchFocus]);

  const handleCreateLink = async () => {
    setErrorMessage(null);

    try {
      const response = await linkMutation.mutateAsync();
      setGeneratedLink(response.link);
      window.open(response.link, "_blank", "noopener,noreferrer");
    } catch (error: unknown) {
      const message = isApiError(error) ? error.message : t("errors.http.serverOrNetwork");
      setErrorMessage(message);
      toast.error(message);
    }
  };

  const handleCopyLink = async () => {
    if (!generatedLink) {
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedLink);
      toast.success(t("telegram.linkCopied"));
    } catch {
      toast.error(t("telegram.copyFailed"));
    }
  };

  const handleRefreshStatus = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Send className="text-primary size-5" aria-hidden="true" />
            <span>{t("telegram.cardTitle")}</span>
          </CardTitle>
          <Badge
            variant="outline"
            className={
              telegramLinked
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-100 text-slate-700"
            }
          >
            {telegramLinked ? t("telegram.linkedBadge") : t("telegram.notLinkedBadge")}
          </Badge>
        </div>
        <CardDescription>{t("telegram.cardDesc")}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {telegramLinked ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{t("telegram.linkedDesc")}</span>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">{t("telegram.notLinkedDesc")}</p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={telegramLinked ? "outline" : "default"}
            disabled={linkMutation.isPending}
            onClick={() => void handleCreateLink()}
            className="gap-1.5"
          >
            {linkMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>{t("telegram.generatingButton")}</span>
              </>
            ) : (
              <>
                <Send className="size-4" aria-hidden="true" />
                <span>
                  {telegramLinked ? t("telegram.relinkButton") : t("telegram.connectButton")}
                </span>
              </>
            )}
          </Button>

          {!telegramLinked ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isRefreshing}
              onClick={() => void handleRefreshStatus()}
              className="gap-1.5"
            >
              <RefreshCw
                className={isRefreshing ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              <span>{t("telegram.refreshStatusButton")}</span>
            </Button>
          ) : null}
        </div>

        {generatedLink ? (
          <div className="bg-muted/40 space-y-3 rounded-lg border p-3">
            <p className="text-muted-foreground text-xs">{t("telegram.linkReadyHint")}</p>
            <p className="bg-background rounded border px-2.5 py-2 font-mono text-xs break-all">
              {generatedLink}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" asChild className="gap-1.5">
                <a href={generatedLink} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden="true" />
                  <span>{t("telegram.openBotButton")}</span>
                </a>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyLink()}
                className="gap-1.5"
              >
                <Copy className="size-4" aria-hidden="true" />
                <span>{t("telegram.copyLinkButton")}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
