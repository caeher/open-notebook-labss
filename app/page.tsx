import { AppProviders } from "@/components/providers/app-providers";
import { WorkspaceLoader } from "@/features/workspace/workspace-loader";


export default function Home() {
  return (
    <AppProviders aiConfig={{ model: "Simulador local", reasoningEffort: "medio" }}>
      <WorkspaceLoader />
    </AppProviders>
  );
}
