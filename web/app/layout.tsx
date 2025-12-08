import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Preflight Dashboard',
  description: 'Automated sanity checks for frontend deployments',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-background">{children}</div>
      </body>
    </html>
  );
}

