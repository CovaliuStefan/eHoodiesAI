import React from 'react';
import HeaderHome from '../z_homepage/components/a_header/header_home';
import Body1 from './components2/b_body/body_1';
import Footer from './components2/c_footer/footer';

// Catalog and product pages share the shop's header and footer.
function App2() {
  return (
    <>
      <HeaderHome />
      <Body1 />
      <Footer />
    </>
  );
}

export default App2;
