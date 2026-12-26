export default function BuyerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-dvh bg-[#F6F1E9]/60">
      <div className="mx-auto min-h-dvh w-full max-w-md bg-canvas shadow-sm">
        {children}
      </div>
    </div>
  );
}
