export default async function OverviewGreeting({
  getUserName,
}: {
  getUserName?: () => Promise<string | null>;
}) {
  const userName = getUserName ? await getUserName() : null;
  if (!userName) return null;

  return (
    <span className="animate-in fade-in duration-150">, {userName}</span>
  );
}
