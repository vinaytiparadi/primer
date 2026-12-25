import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function generateShareId(): string {
    return randomBytes(16).toString("base64url");
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => null);

    if (!body || typeof body !== "object") {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const hasIsPublic = typeof body.isPublic === "boolean";
    const regenerate = body.regenerate === true;

    if (!hasIsPublic && !regenerate) {
        return NextResponse.json(
            { error: "Provide isPublic (boolean) or regenerate (true)" },
            { status: 400 }
        );
    }

    const existing = await prisma.prompt.findFirst({
        where: { id, userId: session.user.id },
        select: {
            id: true,
            isPublic: true,
            shareId: true,
            sharedAt: true,
        },
    });

    if (!existing) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const nextIsPublic = hasIsPublic ? body.isPublic : existing.isPublic;
    const needsNewToken = regenerate || (nextIsPublic && !existing.shareId);
    const nextShareId = needsNewToken ? generateShareId() : existing.shareId;
    const nextSharedAt =
        nextIsPublic && (!existing.isPublic || regenerate || !existing.sharedAt)
            ? new Date()
            : existing.sharedAt;

    // Update sharing metadata via raw SQL so @updatedAt is not bumped
    await prisma.$executeRaw`
        UPDATE prompts
        SET "isPublic" = ${nextIsPublic},
            "shareId" = ${nextShareId},
            "sharedAt" = ${nextSharedAt}
        WHERE id = ${id} AND "userId" = ${session.user.id}
    `;

    return NextResponse.json({
        id: existing.id,
        isPublic: nextIsPublic,
        shareId: nextShareId,
        sharedAt: nextSharedAt ? nextSharedAt.toISOString() : null,
    });
}
