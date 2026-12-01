import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PageHead } from './components/PageHead';
import { Home } from './pages/Home';
import { Tools } from './pages/Tools';
import { ToolWorkspace } from './pages/ToolWorkspace';
import { Privacy } from './pages/Privacy';
import { Docs } from './pages/Docs';
import { Credits } from './pages/Credits';
import { tr } from './lib/i18n';
import { localizedPath, pageLanguage } from './lib/page-language';

export function NotFound() {
  return <div className="page">
    <h1>{tr('Halaman tidak ditemukan', 'Page not found')}</h1>
    <Link to="/tools">{tr('Lihat semua alat PDF', 'See all PDF tools')}</Link>
  </div>;
}

export function AppRoutes() {
  return <>
    <PageHead />
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/tools/:toolId" element={<ToolWorkspace />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </>;
}

export default function App() {
  const basename = localizedPath('/', pageLanguage(window.location.pathname));
  return <BrowserRouter basename={basename}><AppRoutes /></BrowserRouter>;
}
