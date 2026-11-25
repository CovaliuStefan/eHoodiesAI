import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, Link} from 'react-router-dom';
import App2 from './z_site2/app2';
import AppHomepage from './z_homepage/app_home';
import ItemPage from './z_site2/components2/b_body/itemPage';
import LoginPage from './z_homepage/otherComponents/loginPage';
import { auth, handleUserProfile } from './firebase/utils';
import {useDispatch} from 'react-redux';
import { setCurrentUser } from './redux/User/user.actions';
import { onSnapshot } from "firebase/firestore";
import WithAuth from './hoc/withAuth';
import RegisterPage from './z_homepage/otherComponents/registerPage';
import ProfilePage from './z_homepage/otherComponents/profilePage';
import FavoritesPage from './z_homepage/otherComponents/favoritesPage';
import CartPage from './z_homepage/otherComponents/cartPage';
import Canceled from './z_homepage/otherComponents/canceled';
import Success from './z_homepage/otherComponents/success';
import AdminUser from './admin/AdminUser';

function App(){

  const dispatch = useDispatch();

  useEffect(()=>{
    let unsubUser = null;
    const authListener = auth.onAuthStateChanged(async userAuth =>{
      // stop listening to the previous user's document before switching
      if(unsubUser){ unsubUser(); unsubUser = null; }
      if(userAuth){
        const userRef = await handleUserProfile(userAuth);
        unsubUser = onSnapshot(userRef, (snapshot) =>{
          dispatch(setCurrentUser({
            ...snapshot.data()
          }));
        })
        return;
      }
      dispatch(setCurrentUser(userAuth))
    });
    return () =>{
      if(unsubUser) unsubUser();
      authListener();
    };
  },[dispatch])

  return (
      <BrowserRouter> 
      <Routes>  
        <Route path="/" element={<AppHomepage/>}/>
        <Route path="/login" element={<LoginPage/>}/>
        <Route path="/profile" element={<WithAuth><ProfilePage/></WithAuth>}/>
        <Route path="/register" element={<RegisterPage/>}/>
        <Route path="/favorites" element={<WithAuth><FavoritesPage/></WithAuth>}/>
		<Route path="/admin-user" element={<AdminUser />} />
        <Route path="/cart" element={<CartPage/>}/>
        <Route path="/success" element={<Success/>}/>
        <Route path="/canceled" element={<Canceled/>}/>
        <Route path="2">
          <Route path="products">
            <Route path=":queries" element={<App2/>}/>
          </Route>
          <Route path="item" element={<App2/>}>
            <Route path=":queries" element={<ItemPage/>}/>
          </Route>
        </Route>
        <Route path="*" element={<div style={{minHeight:'70vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}><h1 style={{fontSize:'4rem',margin:0}}>404</h1><p>This page doesn't exist.</p><Link to='/' style={{background:'#111',color:'#fff',padding:'10px 22px',borderRadius:6,textDecoration:'none'}}>Back to the shop</Link></div>}/>
      </Routes>
      </BrowserRouter>
  );
  
}

export default App

