import Link from "next/link";
import { Link2Off } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SharedPromptNotFound() {
    return (
        <div className="min-h-screen bg-muted/40 flex flex-col items-center justify-center px-4 text-center">
            <div className="max-w-md space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted border">
                    <Link2Off className="h-6 w-6 text-muted-foreground" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Prompt link unavailable
                </h1>
                <p className="text-sm text-muted-foreground">
                    This shared link does not exist, has been revoked, or the owner has
                    disabled link sharing for this prompt.
                </p>
                <div className="pt-2">
                    <Button variant="outline" asChild>
                        <Link href="/">Go to Primer</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
