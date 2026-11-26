import { Section } from "@/components/Container";
import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <Section>
      <p className="label-mono mb-6 text-graphite">ERROR 404 / PART NOT FOUND</p>
      <h1 className="display mb-10 text-[clamp(2.5rem,6vw,5rem)]">This drawing doesn&apos;t exist.</h1>
      <Button href="/">Back to the workspace</Button>
    </Section>
  );
}
