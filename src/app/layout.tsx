import "./globals.css";
export const metadata = { title: "VoiceDrop Community Edition", description: "Local audience clips for streamers" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
