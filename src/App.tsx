import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { CharsSheet } from './components/CharsSheet';
import { TemplatesSheet } from './components/TemplatesSheet';
import { StoreProvider, useStore } from './lib/store';
import { UiProvider, useUi } from './lib/ui';
import { About } from './screens/About';
import { Armory } from './screens/Armory';
import { Attack } from './screens/Attack';
import { Catalog } from './screens/Catalog';
import { Editor } from './screens/Editor';
import { Home } from './screens/Home';
import type { Screen } from './rules/types';

function Shell() {
  const { toast, purge, storageOk } = useStore();
  const { sheet, setSheet } = useUi();
  return (
    <div className="dh">
      {!storageOk && <div role="alert" className="dh-banner">Storage unavailable — data won't be saved</div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/:screen" element={<AttackRoute />} />
        <Route path="/armory" element={<Armory tab="acolyte" />} />
        <Route path="/armory/weapons" element={<Armory tab="weapons" />} />
        <Route path="/armory/weapons/:id" element={<Editor />} />
        <Route path="/armory/catalog" element={<Catalog />} />
        <Route path="/settings" element={<Armory tab="data" />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {sheet === 'chars' && <CharsSheet onClose={() => setSheet(null)} />}
      {sheet === 'tpl' && <TemplatesRoute onClose={() => setSheet(null)} />}
      {toast && <div className="dh-toast" role="status">{toast}</div>}
      {purge && <div className="dh-purge" />}
      <div className="dh-vig" /><div className="dh-scan" />
    </div>
  );
}

const ATTACK: string[] = ['ranged', 'melee', 'defense'];

function AttackRoute() {
  const { screen } = useParams();
  return ATTACK.includes(screen ?? '') ? <Attack /> : <Navigate to="/" replace />;
}

function TemplatesRoute({ onClose }: { onClose: () => void }) {
  // templates sheet is only opened from an attack screen
  const path = useLocation().pathname.replace(/^\//, '');
  const screen = (ATTACK.includes(path) ? path : 'ranged') as Screen;
  return <TemplatesSheet screen={screen} onClose={onClose} />;
}

export default function App() {
  return (
    <StoreProvider>
      <UiProvider>
        <HashRouter><Shell /></HashRouter>
      </UiProvider>
    </StoreProvider>
  );
}
