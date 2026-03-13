export function LoadingScreen() {
  return (
    <div className="min-h-app-screen flex items-center justify-center bg-background px-4 text-foreground">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
    </div>
  );
}
