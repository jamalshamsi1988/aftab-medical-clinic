import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { getSettings, listServices } from '@/lib/data';

export default async function SiteLayout({ children }) {
  const [settings, services] = await Promise.all([getSettings(), listServices()]);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header settings={settings} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} services={services} />
    </div>
  );
}
