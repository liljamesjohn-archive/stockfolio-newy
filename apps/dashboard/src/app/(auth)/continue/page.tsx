import { ContinueForm } from "@/components/continue-form";
import { MaxWidthWrapper } from "@/components/max-width-wrapper";

export default function ContinuePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center">
      <MaxWidthWrapper className="max-w-md px-12">
        <ContinueForm />
      </MaxWidthWrapper>
    </main>
  );
}
