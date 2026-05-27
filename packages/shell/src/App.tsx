import React, { Suspense, lazy } from 'react';
import ErrorBoundary from './ErrorBoundary';
import CartLoader from './CartLoader';

const Header = lazy(() => import('header/Header'));
const Footer = lazy(() => import('footer/Footer'));
const Cards = lazy(() => import('cards/Cards'));

const LoadingSpinner: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }} aria-label={`Loading ${label}`}>
    <div className="spinner" />
  </div>
);

const App: React.FC = () => {
  return (
    <div className="app">
      {/* Seeds Redux store with the user's existing cart from the API */}
      <CartLoader />

      <ErrorBoundary name="Header">
        <Suspense fallback={<LoadingSpinner label="header" />}>
          <Header />
        </Suspense>
      </ErrorBoundary>

      <main>
        <ErrorBoundary name="Cards">
          <Suspense fallback={<LoadingSpinner label="products" />}>
            <Cards />
          </Suspense>
        </ErrorBoundary>
      </main>

      <ErrorBoundary name="Footer">
        <Suspense fallback={<LoadingSpinner label="footer" />}>
          <Footer />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};

export default App;
