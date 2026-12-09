import Overlay from "@/components/overlay";
export default async function OverlayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <Overlay token={token} />;
}
