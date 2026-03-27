import { notFound } from "next/navigation";
import { attentionModules } from "../modules";
import AttentionModulePage from "../../../components/AttentionModulePage";

export default async function ModulePage(
  props: PageProps<"/attention/[module]">
) {
  const { module } = await props.params;
  const moduleKey = module as keyof typeof attentionModules;
  const moduleData = attentionModules[moduleKey];

  if (!moduleData) {
    notFound();
  }

  return (
    <AttentionModulePage
      moduleKey={moduleKey}
      moduleData={moduleData}
    />
  );
}
