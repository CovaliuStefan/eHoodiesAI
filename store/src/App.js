import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import WithAuth from './hoc/withAuth';
import useAuthListener from './hooks/useAuthListener';
import AppHomepage from './z_homepage/app_home';
import HeaderHome from './z_homepage/components/a_header/header_home';
import Footer from './z_homepage/components/c_footer/footer';
import NotFound from './components/NotFound';

// The home page loads with the app, every other page is downloaded when it is first opened.
const App2 = lazy(() => import('./z_site2/app2'));
const ItemPage = lazy(() => import('./z_site2/components2/b_body/itemPage'));
const LoginPage = lazy(() => import('./z_homepage/otherComponents/loginPage'));
const RegisterPage = lazy(() => import('./z_homepage/otherComponents/registerPage'));
const ProfilePage = lazy(() => import('./z_homepage/otherComponents/profilePage'));
const FavoritesPage = lazy(() => import('./z_homepage/otherComponents/favoritesPage'));
const CartPage = lazy(() => import('./z_homepage/otherComponents/cartPage'));
const Success = lazy(() => import('./z_homepage/otherComponents/success'));
const Canceled = lazy(() => import('./z_homepage/otherComponents/canceled'));
const AdminUser = lazy(() => import('./admin/AdminUser'));

const PageLoader = () => <div role="status" aria-label="Loading" style={{ minHeight: '60vh' }} />;

// cart, profile and favorites share the shop's header and footer
const Shell = ({ children }) => (<>
  <HeaderHome />
  {children}
  <Footer />
</>);

function App() {
  useAuthListener();

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<AppHomepage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<WithAuth><Shell><ProfilePage /></Shell></WithAuth>} />
          <Route path="/favorites" element={<WithAuth><Shell><FavoritesPage /></Shell></WithAuth>} />
          <Route path="/cart" element={<Shell><CartPage /></Shell>} />
          <Route path="/success" element={<Shell><Success /></Shell>} />
          <Route path="/canceled" element={<Shell><Canceled /></Shell>} />
          <Route path="/admin-user" element={<AdminUser />} />
          <Route path="2">
            <Route path="products">
              <Route path=":queries" element={<App2 />} />
            </Route>
            <Route path="item" element={<App2 />}>
              <Route path=":queries" element={<ItemPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
