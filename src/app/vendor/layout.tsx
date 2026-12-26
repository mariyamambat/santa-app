export default function VendorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <div className="mx-auto min-h-dvh w-full max-w-lg border-x border-border-warm bg-surface">
        {children}
      </div>
    </div>
  );
}
