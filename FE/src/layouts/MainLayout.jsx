import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-glow bg-blue-600 -top-48 -left-40" />
      <div className="bg-glow bg-violet-600 top-64 -right-48" />
      <div className="bg-glow bg-cyan-600 -bottom-64 left-1/3" />

      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
