import { MissionDetailPage } from "@/modules/missions/MissionDetailPage";

export default async function Page({
  params,
}: {
  params: Promise<{ missionId: string }>;
}) {
  const { missionId } = await params;

  return <MissionDetailPage missionId={missionId} />;
}
