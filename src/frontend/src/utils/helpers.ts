export function truncatePrincipal(principal: string, chars = 6): string {
  if (principal.length <= chars * 2 + 3) return principal;
  return `${principal.slice(0, chars)}...${principal.slice(-chars)}`;
}

export function relativeTime(timestamp: bigint): string {
  const now = Date.now();
  // Backend timestamps are in nanoseconds
  const ms = Number(timestamp / BigInt(1_000_000));
  const diffMs = now - ms;
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 4) return `${diffWeek}w ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function extractTags(title: string): string[] {
  const tagMap: Record<string, string[]> = {
    announcement: ["announcement", "announce", "update"],
    general: ["general", "discuss", "chat", "talk"],
    support: ["support", "help", "assist", "issue", "bug", "problem"],
    tech: ["tech", "code", "dev", "software", "app"],
    security: ["security", "safe", "privacy", "protect"],
    community: ["community", "member", "join", "welcome"],
    news: ["news", "latest", "breaking"],
  };

  const lower = title.toLowerCase();
  const found: string[] = [];
  for (const [tag, keywords] of Object.entries(tagMap)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      found.push(tag);
    }
  }
  return found.length > 0 ? found : ["general"];
}

export function avatarColor(name: string): string {
  const colors = [
    "from-cyan-500 to-blue-600",
    "from-purple-500 to-pink-600",
    "from-blue-500 to-indigo-600",
    "from-teal-500 to-cyan-600",
    "from-violet-500 to-purple-600",
    "from-fuchsia-500 to-pink-600",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
