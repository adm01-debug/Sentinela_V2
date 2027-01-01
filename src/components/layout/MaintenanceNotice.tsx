import { Wrench } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function MaintenanceNotice({ message }: { message: string }) {
  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="bg-muted mb-2 flex h-11 w-11 items-center justify-center rounded-full">
            <Wrench className="text-muted-foreground h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle>Manutenção programada</CardTitle>
          <CardDescription>O sistema está temporariamente indisponível.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm" data-testid="maintenance-message">
            {message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
