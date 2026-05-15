import './globals.css';

export const metadata = {
  title: 'CalcVault - Premium Calculator',
  description: 'A modern calculator application with history and analytics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#0D1117] text-white">
        {children}
      </body>
    </html>
  );
}