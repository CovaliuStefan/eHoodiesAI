import React, { useState, useEffect } from "react";
import {Link ,NavLink, useParams} from 'react-router-dom';
import "./header_home_css.css";
import categoriiHeader from "../../../z_site2/data2/categorii";
import {useSelector, useDispatch} from 'react-redux';
import { resetProductsArray, resetSearchProductsArray, getSearchProducts } from "../../../redux/Products/products.actions";
import ItemCard from "../../../z_site2/components2/b_body/itemCard";

const mapState = ({user, products}) =>({
    currentUser: user.currentUser,
    // productsArray: products.productsArray,
    searchProductsArray: products.searchProductsArray,
});

function HeaderHome(){
    const {queries} = useParams()    
    const [genSelect,setGenSelect]=useState(0)
    const [showMore,setShowMore]=useState(0)
    const [searchShow,setSearchShow]=useState(0)
    const [searchValue,setSearchValue]=useState('')
    const [showMoreCategory,setShowMoreCategory]=useState('')
    const dispatch = useDispatch()
    const {currentUser,searchProductsArray} = useSelector(mapState);
    // const searchResultItems = productsArray
    const searchResultItems = searchProductsArray

    function getProp(q,s1){
        if(!q)return false;
        let idx1=q.indexOf(`${s1}`)
        if(idx1>=0){
            let idx2=q.indexOf('&',idx1)
            if(idx2===-1)idx2=q.length
            let one = q.substring(idx1+1+s1.length,idx2)
            return one;
        }else return false;
    }

    useEffect(() => {
        if (searchValue.trim() === "") {
            dispatch(resetSearchProductsArray());
            return;
        }

        const delayDebounceFn = setTimeout(() => {
            const filters = {
                "keywords": { "operator": ">", "value": `${searchValue}` }
            }
            dispatch(getSearchProducts(filters));
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchValue, dispatch]);

    function submitSearch(e){
        e.preventDefault()
        console.log("pressed")
        for(const prop in categoriiHeader[genSelect]["sub_ctgr1"]){
            if(prop === searchValue) {
            console.log(`${prop} : ${searchValue}`)}
            for(const prop2 in categoriiHeader[genSelect]["sub_ctgr1"][prop]){
                if(prop2 === searchValue)
                console.log(`${prop}-${prop2} : ${searchValue}`)
                if(categoriiHeader[genSelect]["sub_ctgr1"][prop][prop2].includes(searchValue))
                console.log(`${prop}-${prop2}-[] : ${searchValue}`)
            }
        }
    }

    function changeSearchValue(e){
        e.preventDefault()
        setSearchValue(e.target.value)
    }

    useEffect(()=>{
        if(getProp(queries,"gen")==="man")
        setGenSelect(0)
        else if(getProp(queries,"gen")==="woman")
        setGenSelect(1)
        else if(getProp(queries,"gen")==="child")
        setGenSelect(2)

        dispatch(resetProductsArray())
    },[queries,dispatch])

    return(
        <div className="Header_home">
            <div className="Row1">
                <div className="Stanga">
                    <div className="Filtre">
                        <p className={genSelect===0?"activeGenFiltru":"genFiltru"} onClick={()=>setGenSelect(0)}>Barbati</p>
                        <p className={genSelect===1?"activeGenFiltru":"genFiltru"} onClick={()=>setGenSelect(1)}>Femei</p>
                        <p className={genSelect===2?"activeGenFiltru":"genFiltru"} onClick={()=>setGenSelect(2)}>Copii</p>
                    </div>
                    <div className="Meniu">
                        <p  onClick={()=>setShowMore(1)} className="ImagineMeniu fa fa-bars"></p>
                        <p className="meniu">Meniu</p>
                    </div>
                </div>
                
                <div className="Logo_header">
                    <Link to="/" style={{textDecoration:"none",color:"unset"}}>
                    <p className="logo_header">eHoodies</p>
                    </Link>
                </div>
                <div className="Dreapta">
                    <Link to={"/profile"}><p className="fa fa-user-o"></p></Link>
                    <Link to={"/"}><p className="fa fa-bell-o"></p></Link>
                    <Link to={"/favorites"}><p className="fa fa-heart-o"></p></Link>
                    <Link to={"/cart"}><p className="fa fa-shopping-cart"></p></Link>
                </div>
            </div>

            <div className="Row2">
                <div className="Categorii">
                    { Object.keys(categoriiHeader[genSelect].sub_ctgr1).map((item,index)=>{
                        return(
                            <NavLink key={index} className={"ctgrHeader"} style={({isActive})=>{return{textDecoration:(isActive||getProp(queries,"category")===item)?"underline":"none"}}}  to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}`}>{item}</NavLink>
                            )
                        })
                    }
                </div>
                <div className="Search" onClick={()=>setSearchShow(1)}>
                    <p className="fa fa-search imagineSearch"></p>
                    <p className="searchBar">Cauta branduri, categorii sau produse</p>
                </div>
            </div>

            {searchShow ? (
                <div className="searchOverlay" onClick={() => setSearchShow(0)}>
                    <div className="searchModal" onClick={(e) => e.stopPropagation()}>
                        <div className="searchTopBar">
                            <form className="searchInternalForm" onSubmit={(e)=>submitSearch(e)}>
                                <i className="fa fa-search"></i>
                                <input type="text" placeholder="Cauta..." autoFocus value={searchValue} onChange={(e)=>changeSearchValue(e)}/>
                            </form>
                            <p className="closeSearch fa fa-times" onClick={()=>setSearchShow(0)}></p>
                        </div>
                        
                        <div className="searchResultsContainer">
                            {/* CATEGORII */}
                            {searchValue && Object.keys(categoriiHeader[genSelect]["sub_ctgr1"]).map((item,index)=>{
                                const isCatMatch = item.toLowerCase().includes(searchValue.toLowerCase());
                                return (
                                    <div key={index}>
                                        {isCatMatch && (
                                            <Link className="suggestionLink" onClick={() => setSearchShow(0)} to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}`}>{item}</Link>
                                        )}
                                        {Object.keys(categoriiHeader[genSelect]["sub_ctgr1"][item]).map((item2,index2)=>{
                                            const isSubMatch = item2.toLowerCase().includes(searchValue.toLowerCase());
                                            const subArrayMatch = categoriiHeader[genSelect]["sub_ctgr1"][item][item2].includes(searchValue);
                                            return (
                                                <div key={index2}>
                                                    {isSubMatch && (
                                                        <Link className="suggestionLink" onClick={() => setSearchShow(0)} to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}&ctgr2=${item2}`}>{item} - {item2}</Link>
                                                    )}
                                                    {subArrayMatch && (
                                                        <Link className="suggestionLink" onClick={() => setSearchShow(0)} to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}&ctgr2=${item2}&sub_ctgr1=${searchValue}`}>{item2}: {searchValue}</Link>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                )
                            })}

                            {/* COLECTII */}
                            {searchValue && Object.keys(categoriiHeader[genSelect]["collections"]).map((item,index)=>{
                                const isColMatch = item.toLowerCase().includes(searchValue.toLowerCase());
                                const hasColItems = categoriiHeader[genSelect]["collections"][item]["items"].includes(searchValue);
                                return (
                                    <div key={index}>
                                        {isColMatch && (
                                            <Link className="suggestionLink" onClick={() => setSearchShow(0)} to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}`}>{item}</Link>
                                        )}
                                        {hasColItems && (
                                            <Link className="suggestionLink" onClick={() => setSearchShow(0)} to={`/2/products/gen=${genSelect===0?"man":genSelect===1?"woman":"child"}&ctgr=${item}&ctgr2=${searchValue}`}>{item} collection: {searchValue}</Link>
                                        )}
                                    </div>
                                )
                            })}

                            {/* PRODUSE REDUX */}
                            <div className="searchProductsGrid">
                                {searchResultItems.length ?
                                    searchResultItems.map((item,index)=>{
                                        return (
                                            <div key={index} className="searchProductCard">
                                                <ItemCard className="Card" item={item} currentUser={currentUser} favorite={currentUser?.favorites.includes(item.id)}/>
                                                <Link onClick={() => setSearchShow(0)} to={`/2/item/gen=${item.gen}&category=${item.category[item.category.length-1]}&name=${item.name}&color=${item.colors[0]||'color'}&id=${item.id}&groupId=${item.groupId}`}>
                                                    <p className="productSearchInfo">{item.name} : {item.price} RON</p>
                                                </Link>
                                            </div>
                                        )
                                    })
                                : searchValue && <p className="noResultsText">Niciun produs gasit.</p>}
                        </div>
                    </div>
                </div>
            </div>
            ) : ''}
        </div>
    )
}

export default HeaderHome;