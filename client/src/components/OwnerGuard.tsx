import { useAuth } from "@/_core/hooks/useAuth";
import { Redirect } from "wouter";
import { Loader2 } from "lucide-react";

// Owner email for access control
const OWNER_EMAIL = "arnes.osmic@gmail.com";

interface OwnerGuardProps {
  children: React.ReactNode;
  fallbackPath?: string;
}

export function OwnerGuard({ children, fallbackPath = "/" }: OwnerGuardProps) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Check if user is authenticated and is the owner
  const isOwner = isAuthenticated && user?.email === OWNER_EMAIL;

  if (!isOwner) {
    return <Redirect to={fallbackPath} />;
  }

  return <>{children}</>;
}

export function useIsOwner() {
  const { user, isAuthenticated } = useAuth();
  return isAuthenticated && user?.email === OWNER_EMAIL;
}
