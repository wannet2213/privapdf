import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppLayout } from './components/AppLayout';
import { PageHead } from './components/PageHead';
import { Home } from './pages/Home';
import { AppHome, AppTools } from './pages/AppDashboard';
import { AppCredits, AppDocs, AppPrivacy } from './pages/AppInfo';
import { Tools } from './pages/Tools';
import { ToolWorkspace } from './pages/ToolWorkspace';
import { Privacy } from './pages/Privacy';
import { Docs } from './pages/Docs';
import { Credits } from './pages/Credits';
import { tr } from './lib/i18n';

export function NotFound() {
  return <div className="page">
    <h1>{tr('Halaman tidak ditemukan', 'Page not found')}</h1>
    <Link to="/tools">{tr('Lihat semua alat PDF', 'See all PDF tools')}</Link>
  </div>;
}

export function AppRoutes({ appMode }: { appMode: boolean }) {
  return <>
    <PageHead />
    <Routes>
      <Route element={appMode ? <AppLayout /> : <Layout />}>
        <Route path="/" element={appMode ? <AppHome /> : <Home />} />
        <Route path="/tools" element={appMode ? <AppTools /> : <Tools />} />
        <Route path="/tools/:toolId" element={<ToolWorkspace appMode={appMode} />} />
        <Route path="/privacy" element={appMode ? <AppPrivacy /> : <Privacy />} />
        <Route path="/docs" element={appMode ? <AppDocs /> : <Docs />} />
        <Route path="/credits" element={appMode ? <AppCredits /> : <Credits />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </>;
}

export default function App({ basename, appMode }: { basename: string; appMode: boolean }) {
  return <BrowserRouter basename={basename}><AppRoutes appMode={appMode} /></BrowserRouter>;
}
