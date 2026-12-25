"use client";

import { useState, useSyncExternalStore } from "react";
import {
    Check,
    Copy,
    ExternalLink,
    Globe,
    Loader2,
    Lock,
    RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export interface ShareState {
    isPublic: boolean;
    shareId: string | null;
    sharedAt: string | null;
}

interface SharePromptDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    promptId: string;
    promptTitle: string;
    isPublic: boolean;
    shareId: string | null;
    sharedAt: string | null;
    onShareChange: (next: ShareState) => void;
}

const subscribeNoop = () => () => {};
const getClientOrigin = () => window.location.origin;
const getServerOrigin = () => "";

export function SharePromptDialog({
    open,
    onOpenChange,
    promptId,
    promptTitle,
    isPublic,
    shareId,
    onShareChange,
}: SharePromptDialogProps) {
    const origin = useSyncExternalStore(subscribeNoop, getClientOrigin, getServerOrigin);
    const [updating, setUpdating] = useState(false);
    const [regenerating, setRegenerating] = useState(false);
    const [copied, setCopied] = useState(false);
    const [confirmRegenerate, setConfirmRegenerate] = useState(false);

    const shareUrl = shareId && origin ? `${origin}/s/${shareId}` : shareId ? `/s/${shareId}` : "";

    function handleOpenChange(nextOpen: boolean) {
        if (!nextOpen) {
            setConfirmRegenerate(false);
            setCopied(false);
        }
        onOpenChange(nextOpen);
    }

    async function toggleShare() {
        setUpdating(true);
        setConfirmRegenerate(false);
        try {
            const res = await fetch(`/api/prompts/${promptId}/share`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isPublic: !isPublic }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                throw new Error(err?.error || "Failed to update sharing settings");
            }
            const data: ShareState = await res.json();
            onShareChange(data);
            toast({
                title: data.isPublic ? "Link sharing enabled" : "Link sharing disabled",
                description: data.isPublic
                    ? "Anyone with the link can now view this prompt."
                    : "The shared link can no longer be accessed.",
            });
        } catch (error) {
            toast({
                title: "Could not update sharing",
                description:
                    error instanceof Error ? error.message : "Please try again.",
                variant: "destructive",
            });
        } finally {
            setUpdating(false);
        }
    }

    async function regenerateLink() {
        setRegenerating(true);
        try {
            const res = await fetch(`/api/prompts/${promptId}/share`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ regenerate: true, isPublic: true }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                throw new Error(err?.error || "Failed to regenerate share link");
            }
            const data: ShareState = await res.json();
            onShareChange(data);
            setConfirmRegenerate(false);
            setCopied(false);
            toast({
                title: "Link regenerated",
                description: "The previous share link has been invalidated.",
            });
        } catch (error) {
            toast({
                title: "Could not regenerate link",
                description:
                    error instanceof Error ? error.message : "Please try again.",
                variant: "destructive",
            });
        } finally {
            setRegenerating(false);
        }
    }

    async function copyLink() {
        if (!shareUrl) return;
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            toast({
                title: "Link copied",
                description: "Share link copied to clipboard.",
            });
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast({
                title: "Copy failed",
                description: "Please copy the link manually from the input field.",
                variant: "destructive",
            });
        }
    }

    const busy = updating || regenerating;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Share prompt</DialogTitle>
                    <DialogDescription className="truncate">
                        Manage public link access for &ldquo;{promptTitle}&rdquo;.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-1">
                    <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5 bg-muted/30">
                        <div className="flex items-start gap-3 min-w-0">
                            <div
                                className={cn(
                                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                                    isPublic
                                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                                        : "bg-muted border-border text-muted-foreground"
                                )}
                            >
                                {isPublic ? (
                                    <Globe className="h-4 w-4" />
                                ) : (
                                    <Lock className="h-4 w-4" />
                                )}
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-sm font-medium leading-none">
                                    Public link sharing
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {isPublic
                                        ? "Anyone with the link can view and copy all versions."
                                        : "Only you can view this prompt."}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={isPublic}
                            aria-label="Toggle public link sharing"
                            disabled={busy}
                            onClick={toggleShare}
                            className={cn(
                                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                                isPublic ? "bg-primary" : "bg-muted-foreground/30"
                            )}
                        >
                            <span
                                className={cn(
                                    "pointer-events-none inline-flex h-5 w-5 items-center justify-center rounded-full bg-background shadow transition-transform",
                                    isPublic ? "translate-x-[22px]" : "translate-x-0.5"
                                )}
                            >
                                {updating && (
                                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                                )}
                            </span>
                        </button>
                    </div>

                    {isPublic && shareId ? (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Input
                                    readOnly
                                    value={shareUrl}
                                    onFocus={(e) => e.currentTarget.select()}
                                    className="font-mono text-xs bg-muted/30"
                                    aria-label="Shareable prompt link"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={copyLink}
                                    title="Copy link"
                                    disabled={busy}
                                >
                                    {copied ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    asChild
                                    title="Open shared link"
                                >
                                    <a
                                        href={`/s/${shareId}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </Button>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
                                <span>Not indexed by search engines.</span>
                                {confirmRegenerate ? (
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-xs"
                                            disabled={busy}
                                            onClick={() => setConfirmRegenerate(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            className="h-7 px-2 text-xs gap-1"
                                            disabled={busy}
                                            onClick={regenerateLink}
                                        >
                                            {regenerating && (
                                                <Loader2 className="h-3 w-3 animate-spin" />
                                            )}
                                            Invalidate old link
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                                        disabled={busy}
                                        onClick={() => setConfirmRegenerate(true)}
                                    >
                                        <RefreshCw className="h-3 w-3" />
                                        Regenerate link
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : shareId ? (
                        <p className="text-xs text-muted-foreground px-1">
                            Previously shared links are disabled. Turning link sharing back on
                            will restore your existing link.
                        </p>
                    ) : null}
                </div>
            </DialogContent>
        </Dialog>
    );
}
