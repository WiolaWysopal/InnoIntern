import './global.css';
import { AuthProvider } from '@/context/auth-context';

export const metadata = {
  title: 'Client App',
  description: 'Social App',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
