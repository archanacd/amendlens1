import { useState } from 'react';
import { Layout } from './components/Layout';
import { AboutScreen } from './screens/AboutScreen';
import { AskScreen } from './screens/AskScreen';
import { CategoriesScreen } from './screens/CategoriesScreen';
import { DisclaimerScreen } from './screens/DisclaimerScreen';
import { ExplorerScreen } from './screens/ExplorerScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LanguageScreen } from './screens/LanguageScreen';
import { SearchScreen } from './screens/SearchScreen';
import { SourcesScreen } from './screens/SourcesScreen';
import type { Language, ScreenId } from './types';

export function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [pendingQuestion, setPendingQuestion] = useState('');

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return (
          <HomeScreen
            language={language}
            onNavigate={setActiveScreen}
            onAskQuestion={(q) => setPendingQuestion(q)}
          />
        );
      case 'explorer':
        return <ExplorerScreen onNavigate={setActiveScreen} />;
      case 'search':
        return <SearchScreen onNavigate={setActiveScreen} />;
      case 'ask':
        return (
          <AskScreen
            language={language}
            initialQuestion={pendingQuestion}
            onNavigate={setActiveScreen}
          />
        );
      case 'categories':
        return <CategoriesScreen />;
      case 'sources':
        return <SourcesScreen />;
      case 'language':
        return <LanguageScreen language={language} onSelectLanguage={setLanguage} />;
      case 'about':
        return <AboutScreen />;
      case 'disclaimer':
        return <DisclaimerScreen />;
    }
  };

  return (
    <Layout activeScreen={activeScreen} onNavigate={setActiveScreen} language={language}>
      {renderScreen()}
    </Layout>
  );
}

export default App;
