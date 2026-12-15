import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const metadata = {
  title: 'IMD Jaipur | Live Weather Warnings & Portal',
  description:
    'Meteorological Centre Jaipur — Live weather advisories, radar imagery, and permission-based weather management portal.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="h-dvh w-screen overflow-hidden flex flex-col md:flex-row bg-gradient-to-br from-slate-50 via-sky-50/40 to-blue-50/60 dark:from-slate-950 dark:via-slate-950 dark:to-sky-950/30">
        <ThemeProvider>
          <Navbar />
          <div className="flex-1 min-w-0 min-h-0 h-full flex flex-col overflow-hidden">
            <main className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 py-2.5 sm:py-4 overflow-hidden flex flex-col">
              {children}
            </main>
            <Footer />
          </div>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            theme="colored"
            newestOnTop
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
