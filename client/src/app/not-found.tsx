import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="py-32 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="my-4">Page not found.</p>
      <Button href="/" variant="navy">Back home</Button>
    </main>
  );
}
