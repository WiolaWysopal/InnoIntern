import './global.css';
import { AuthProvider } from '../context/auth-context';
import Navbar from '../components/layout/navbar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'delusse.me',
  description:
    'A collaborative digital archive dedicated to Charles DeLusse and musical discoveries.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
