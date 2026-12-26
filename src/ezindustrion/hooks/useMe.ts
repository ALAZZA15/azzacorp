import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/ezindustrion/lib/api";
import type { UserPublic } from "@/ezindustrion/lib/types";

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => apiGet<UserPublic>("/auth/me"),
    retry: false,
    staleTime: 60_000,
  });
}

export function homePathFor(role: UserPublic["role"]): string {
  return role === "owner" ? "/ezindustrion/owner/dashboard" : "/ezindustrion/tenant";
}