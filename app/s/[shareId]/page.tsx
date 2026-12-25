import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SharedPromptView } from "./shared-prompt-view";

export const dynamic = "force-dynamic";

const getSharedPrompt = cache(async (shareId: string) => {
    if (!shareId || shareId.length > 128) {
        return null;
    }

    return prisma.prompt.findFirst({
        where: {
            shareId,
            isPublic: true,
        },
        select: {
            title: true,
            description: true,
            updatedAt: true,
            category: {
                select: {
                    name: true,
                    color: true,
                },
            },
            versions: {
                orderBy: { createdAt: "asc" },
                select: {
                    id: true,
                    versionLabel: true,
                    modelTarget: true,
                    content: true,
                    systemPrompt: true,
                    tokenEstimate: true,
                    createdAt: true,
                },
            },
        },
    });
});

export async function generateMetadata({
    params,
}: {
    params: Promise<{ shareId: string }>;
}): Promise<Metadata> {
    const { shareId } = await params;
    const prompt = await getSharedPrompt(shareId);

    if (!prompt) {
        return {
            title: "Prompt Unavailable - Primer",
            robots: { index: false, follow: false },
        };
    }

    return {
        title: `${prompt.title} - Primer`,
        description: prompt.description || "Shared prompt from Primer",
        robots: { index: false, follow: false },
    };
}

export default async function SharedPromptPage({
    params,
}: {
    params: Promise<{ shareId: string }>;
}) {
    const { shareId } = await params;
    const prompt = await getSharedPrompt(shareId);

    if (!prompt) {
        notFound();
    }

    return (
        <SharedPromptView
            prompt={{
                title: prompt.title,
                description: prompt.description,
                updatedAt: prompt.updatedAt.toISOString(),
                category: prompt.category,
                versions: prompt.versions.map((v) => ({
                    ...v,
                    createdAt: v.createdAt.toISOString(),
                })),
            }}
        />
    );
}
