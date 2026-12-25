"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Check,
    ChevronDown,
    Code2,
    Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "@/components/mode-toggle";
import { toast } from "@/components/ui/use-toast";
import { estimateTokens, formatDate } from "@/lib/utils";

export interface SharedVersion {
    id: string;
    versionLabel: string;
    modelTarget: string;
    content: string;
    systemPrompt: string | null;
    tokenEstimate: number | null;
    createdAt: string;
}

export interface SharedPromptData {
    title: string;
    description: string | null;
    updatedAt: string;
    category: {
        name: string;
        color: string | null;
    } | null;
    versions: SharedVersion[];
}

export function SharedPromptView({ prompt }: { prompt: SharedPromptData }) {
    const [activeVersionIndex, setActiveVersionIndex] = useState(
        Math.max(0, prompt.versions.length - 1)
    );
    const [copiedField, setCopiedField] = useState<"content" | "system" | null>(null);

    const currentVersion = prompt.versions[activeVersionIndex];

    async function handleCopy(text: string, field: "content" | "system") {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(field);
            toast({
                title: "Copied!",
                description:
                    field === "system"
                        ? "System prompt copied to clipboard."
                        : "Prompt copied to clipboard.",
            });
            setTimeout(() => {
                setCopiedField((prev) => (prev === field ? null : prev));
            }, 2000);
        } catch {
            toast({
                title: "Copy failed",
                description: "Please select the text and copy it manually.",
                variant: "destructive",
            });
        }
    }

    const tokenCount = currentVersion
        ? currentVersion.tokenEstimate ?? estimateTokens(currentVersion.content)
        : 0;

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col">
            <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-sm">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <Link
                        href="/"
                        className="text-lg font-bold tracking-tight text-primary hover:opacity-80 transition-opacity"
                    >
                        Primer
                    </Link>
                    <ModeToggle />
                </div>
            </header>

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {prompt.category && (
                            <Badge
                                variant="secondary"
                                className="bg-primary/10 text-primary"
                            >
                                {prompt.category.name}
                            </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                            Shared prompt • Updated {formatDate(prompt.updatedAt)}
                        </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        {prompt.title}
                    </h1>

                    {prompt.description && (
                        <p className="text-muted-foreground max-w-2xl leading-relaxed">
                            {prompt.description}
                        </p>
                    )}
                </div>

                {prompt.versions.length > 0 && currentVersion ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            {prompt.versions.length > 1 ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="min-w-[140px] justify-between bg-background"
                                        >
                                            <span className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-semibold">
                                                    v{activeVersionIndex + 1}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {currentVersion.modelTarget}
                                                </span>
                                            </span>
                                            <ChevronDown className="h-4 w-4 opacity-50" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" className="min-w-[160px]">
                                        {prompt.versions.map((v, i) => (
                                            <DropdownMenuItem
                                                key={v.id}
                                                onClick={() => setActiveVersionIndex(i)}
                                                className="justify-between"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <span className="font-mono text-xs">
                                                        v{i + 1}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {v.modelTarget}
                                                    </span>
                                                </span>
                                                {i === activeVersionIndex && (
                                                    <Check className="h-3 w-3" />
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <div className="text-xs text-muted-foreground font-mono">
                                    v1 • {currentVersion.modelTarget}
                                </div>
                            )}

                            <span className="text-xs text-muted-foreground font-mono">
                                ~{tokenCount} tokens
                            </span>
                        </div>

                        <Card className="!p-0 !gap-0 !py-0 border-muted-foreground/20 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                    <Code2 className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-xs font-medium text-muted-foreground font-mono">
                                        {currentVersion.versionLabel} • {currentVersion.modelTarget}
                                    </span>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 gap-1.5"
                                    onClick={() => handleCopy(currentVersion.content, "content")}
                                >
                                    {copiedField === "content" ? (
                                        <>
                                            <Check className="h-4 w-4 text-green-500" />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-4 w-4" />
                                            Copy
                                        </>
                                    )}
                                </Button>
                            </div>

                            <CardContent className="p-0">
                                <div className="text-sm font-mono leading-relaxed">
                                    {currentVersion.systemPrompt && (
                                        <div className="bg-muted/30 p-4 border-b">
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-xs font-semibold text-muted-foreground select-none">
                                                    SYSTEM
                                                </span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7"
                                                    title="Copy system prompt"
                                                    onClick={() =>
                                                        handleCopy(
                                                            currentVersion.systemPrompt!,
                                                            "system"
                                                        )
                                                    }
                                                >
                                                    {copiedField === "system" ? (
                                                        <Check className="h-3.5 w-3.5 text-green-500" />
                                                    ) : (
                                                        <Copy className="h-3.5 w-3.5" />
                                                    )}
                                                </Button>
                                            </div>
                                            <div className="whitespace-pre-wrap text-foreground/80 break-words">
                                                {currentVersion.systemPrompt}
                                            </div>
                                        </div>
                                    )}
                                    <div className="p-6 bg-background whitespace-pre-wrap break-words">
                                        {currentVersion.content}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    <Card>
                        <CardContent className="p-6 text-center text-sm text-muted-foreground">
                            This prompt has no versions yet.
                        </CardContent>
                    </Card>
                )}
            </main>

            <footer className="border-t bg-background/50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 text-center text-xs text-muted-foreground">
                    Shared via <span className="font-medium text-foreground">Primer</span>
                </div>
            </footer>
        </div>
    );
}
