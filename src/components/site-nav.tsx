"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { href: "/patterns", label: "Patterns" },
  { href: "/research", label: "Research" },
  { href: "/skill", label: "Skill" },
  { href: "/mcp", label: "MCP" },
];

/** Primary links, sitting right after the logo. */
export function SiteNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex items-center lg:gap-1.5", className)}>
      {links.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-9 items-center rounded-full bg-background px-2 text-sm max-[359px]:px-1 sm:px-2.5 lg:px-3.5 transition-colors hover:text-foreground",
              isActive ? "font-medium text-foreground" : "text-muted-foreground"
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
