import { Button } from "@/components/ui/button";

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <h1 className="text-3xl font-bold">React Starter</h1>

      <p className="text-muted-foreground">Your application is ready.</p>

      <Button>Get Started</Button>
    </main>
  );
}
