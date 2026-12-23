import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ThemeProvider } from 'next-themes';
import './globals.css';

// Figtree (SIL Open Font License), the components' text face.
const figtree = localFont({
  src: '../public/fonts/Figtree-VariableFont_wght.ttf',
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Spout design system',
  description: 'Spout Finance components and the workbench to test them.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // next-themes stamps the theme class on <html> before React hydrates, so
    // the server markup and the first client render differ on this element.
    <html lang="en" className={figtree.variable} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
