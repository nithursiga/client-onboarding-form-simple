import "./globals.css"; 

export const metadata = { title: "Client Onboarding" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily:
            'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, Cantarell, "Helvetica Neue", Arial',
        }}
      >
        <div style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
          {children}
        </div>
      </body>
    </html>
  );
}
