import { Card, CardDescription, CardHeader } from "@/components/ui/card";

export default function AboutCard() {
  return (
    <div className="max-w-xl mx-auto mt-10">
      <Card>
        <CardHeader>
          {/* <CardTitle>EPRC Guide</CardTitle> */}
          <CardDescription>
            Ask me anything about the EPRC and EB White Papers.
          </CardDescription>
        </CardHeader>
        {/* <CardContent className="text-sm text-muted-foreground/90 leading-normal prose"> 
          <p className="mb-3">A simplified Next.js AI starter kit designed with simplicity and speed in mind.</p>
        </CardContent> */}
      </Card>
    </div>
  );
}
