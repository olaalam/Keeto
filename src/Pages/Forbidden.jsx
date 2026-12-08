import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

const Forbidden = () => {
  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center bg-background text-foreground p-6">
      <div className="container flex flex-col items-center justify-center gap-6 text-center">
        <div className="rounded-full bg-destructive/10 p-6">
          <ShieldAlert className="h-16 w-16 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-extrabold tracking-tighter sm:text-7xl">
            403
          </h1>
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Access denied
          </h2>
          <p className="mx-auto max-w-[500px] text-muted-foreground sm:text-base">
            You do not have permission to view this page. Contact an administrator if you think this is a mistake.
          </p>
        </div>

        <div className="flex flex-col gap-3 min-[400px]:flex-row">
          <Button asChild size="lg" className="px-8">
            <Link to="/">Back to home</Link>
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={() => window.history.back()}
          >
            Go back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Forbidden;
