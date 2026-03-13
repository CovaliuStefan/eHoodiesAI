import React from 'react';
import Headerhome from './components/a_header/header_home';
import BodyHhome from './components/b_body/body_home';
import Footer from './components/c_footer/footer';

function App_homepage(){
    return(
        <div>
            <Headerhome />
            <BodyHhome />
			<Footer />
        </div>
    )
}

export default App_homepage;