import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Team Task Manager',
  description: 'Manage tasks and projects efficiently.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <div className="flex min-h-screen bg-gray-50 text-gray-900">
            <Navbar />
            <main className="flex-1 overflow-x-hidden relative">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
