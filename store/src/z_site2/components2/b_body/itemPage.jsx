import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./itemPage_css.css"
import {useSelector, useDispatch} from 'react-redux';
import { addCartItem } from "../../../redux/Cart/cart.actions";
import { getProducts, resetProductsArray } from "../../../redux/Products/products.actions";
import { handleUpdateCart, handleUpdateFavorites } from "../../../firebase/utils";
import allItemsInventory from "../../../admin/items.json";

const mapState = ({user, products, cart}) =>({
    currentUser: user.currentUser,
    cartItemsArray: cart.cartItemsArray,
    productsArray: products.productsArray
});

function ItemPage(){
    const {currentUser, productsArray, cartItemsArray} = useSelector(mapState);
    const dispatch = useDispatch()
    const {queries} = useParams()
    const params = new URLSearchParams(queries);
    
    const [marime,setMarime]=useState('Alege marimea')
    const [showmarime,setShowMarime]=useState(0)
    const culoriref=useRef(null)
    const imaginiref=useRef(null)

    const [recommendations, setRecommendations] = useState([]);
    const [loadingAI, setLoadingAI] = useState(false);
    const [aiStatus, setAiStatus] = useState("");
    const [isCooldown, setIsCooldown] = useState(false);
    const isRequesting = useRef(false);

    const getSafeImage = (imagePath) => {
        try { return require(`../../data2${imagePath}`); } 
        catch (err) { return require("../../data2/images/hoodie.jpg"); }
    };

    const scrollculori = (scrollOffset) => { culoriref.current.scrollLeft += scrollOffset; };
    const scrollimagini = (scrollOffset) => { imaginiref.current.scrollLeft += scrollOffset; };

    const result = productsArray;
    const mainResult = result.find(item => item.id === params.get("id"));

    const callOpenRouter = async (modelName, messages) => {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer SECRET KEY`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
            },
            body: JSON.stringify({ "model": modelName, "messages": messages, "temperature": 0.4 })
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return await res.json();
    };

    const handleGenerateAI = async () => {
        if (isRequesting.current || isCooldown || !mainResult) return;

        console.log("AI Monitor: Starting process...");
        isRequesting.current = true;
        setLoadingAI(true);
        setRecommendations([]); 

        const mainCat = mainResult.category[0]; 
        console.log("Current item category: " + mainCat);

        let promptInstructions = "";
        if (mainCat === "incaltaminte") {
            promptInstructions = "User is viewing SHOES. Pick 2 IMBRACAMINTE items to complete the set.";
        } else {
            promptInstructions = "User is viewing IMBRACAMINTE. Pick 1 different IMBRACAMINTE and 1 INCALTAMINTE item.";
        }

        let filteredInventory = allItemsInventory
            .filter(p => p.id !== mainResult.id && p.groupId !== mainResult.groupId)
            .sort(() => 0.5 - Math.random());

        const catalogForAI = filteredInventory.slice(0, 45).map(p => ({ 
            id: p.id, 
            name: p.name, 
            category: p.category.join(" > ") 
        }));

        console.log("Catalog size sent to AI: " + catalogForAI.length);

        const models = ["google/gemini-2.0-flash-exp:free", "mistralai/mistral-7b-instruct:free"];
        let aiFoundItems = [];
        let successAI = false;

        for (const model of models) {
            if (successAI) break;
            try {
                setAiStatus(`Styling with ${model.split('/')[1]}...`);
                const messages = [
                    { "role": "system", "content": "You are a Stylist. Create a 3-piece set: 2 Imbracaminte + 1 Incaltaminte. Return ONLY a JSON array of 2 IDs." },
                    { "role": "user", "content": `Item: ${mainResult.name}. Category: ${mainCat}. Instructions: ${promptInstructions} Catalog: ${JSON.stringify(catalogForAI)}` }
                ];

                const data = await callOpenRouter(model, messages);
                const rawText = data.choices?.[0]?.message?.content || "";
                console.log("AI Raw Output (" + model + "): ", rawText);

                const foundIds = rawText.match(/[a-zA-Z0-9_-]{10,}/g) || [];
                console.log("Extracted IDs: ", foundIds);
                
                aiFoundItems = allItemsInventory.filter(p => foundIds.includes(p.id) && p.id !== mainResult.id);
                console.log("Verified valid items from AI: " + aiFoundItems.length);

                if (aiFoundItems.length > 0) successAI = true;
            } catch (e) { console.error("AI Error: ", e.message); }
        }

        let finalOutfit = [...aiFoundItems].slice(0, 2);

        const fillByCategory = (catName, limit) => {
            const currentInOutfit = finalOutfit.filter(item => item.category[0] === catName).length;
            const boostFromCurrentPage = (mainCat === catName ? 1 : 0);
            const needed = limit - (currentInOutfit + boostFromCurrentPage);

            if (needed > 0) {
                console.log("SmartFill: Adding " + needed + " items from " + catName);
                for (let i = 0; i < needed; i++) {
                    const item = filteredInventory.find(p => 
                        p.category[0] === catName && !finalOutfit.includes(p)
                    );
                    if (item) finalOutfit.push(item);
                }
            }
        };

        fillByCategory("incaltaminte", 1);
        fillByCategory("imbracaminte", 2);

        while (finalOutfit.length < 2) {
            const extra = filteredInventory.find(p => !finalOutfit.includes(p));
            if (extra) finalOutfit.push(extra); else break;
        }

        console.log("Final items selected for display: ", finalOutfit.map(i => i.name));
        setRecommendations(finalOutfit.slice(0, 2));
        setAiStatus(successAI ? "✨ Outfit generated by AI!" : "✨ Outfit generated with Smart Fill!");
        
        setLoadingAI(false);
        isRequesting.current = false;
        if(successAI) { setIsCooldown(true); setTimeout(() => setIsCooldown(false), 8000); }
    };

    useEffect(() => {
        dispatch(resetProductsArray());
        const gid = params.get("groupId");
        if(gid) dispatch(getProducts({ "groupId": { "operator": "==", "value": gid } }));
    }, [queries, dispatch]);

    return(<>
        {(result.length && mainResult)?<div className="itemPage">
            <div className="contentItemPage">
                <div className="left">
                    <div className="imagebuttons">
                        <div className="imagebutton left fa fa-chevron-left" onClick={() => scrollimagini(-imaginiref.current.offsetWidth)}></div>
                        <div className="imagebutton rigth fa fa-chevron-right" onClick={() => scrollimagini(imaginiref.current.offsetWidth)}></div>
                    </div>
                    <div className="images" ref={imaginiref}>
                        {mainResult.image.map((item,index)=>(<img className={'itemPageImg'} key={index} src={getSafeImage(item)} alt=""/>))}
                    </div>
                </div>

                <div className="info">
                    <p className="nume" >{mainResult.name}</p>
                    <p className="pret">{`${mainResult.price} lei`}</p>
                    
                    <div className="marime">
                        <p className="marimeTitle">Marime</p>
                        <div className="marimi">
                            <p className="marimeAleasa" onClick={()=>setShowMarime(showmarime===0?1:0)}>{marime}</p>
                            {Object.keys(mainResult.size).map((item,index)=>(
                                <p key={index} onClick={()=>{setMarime(item); setShowMarime(0);}} style={{display: showmarime?'':'none'}} className="itemPageSizes">
                                    {`${item} ${mainResult.size[item]?"":" : Stoc epuizat."}`}
                                </p>
                            ))}
                        </div> 
                    </div>

                    <div className="culoare">
                        <p className="colorname"><span className="title">Culoare: </span>{mainResult.colorname}</p>
                    </div>

                    <div className="culori" ref={culoriref}>
                        {result.map((item,index)=>(
                            <Link key={index} className="itemPageColors" to={`/2/item/gen=${item.gen}&category=${item.category[item.category.length-1]}&name=${item.name}&color=${item.color}&id=${item.id}&groupId=${item.groupId}`}>
                                <div className="color" style={{padding:'0 5px'}}>
                                    {item.image.length ? <img src={getSafeImage(item.image[0])} alt=""/> : <div className="litcollor" style={{backgroundColor:`#${item.color}`,width:'20px',height:'20px',borderRadius:'50%'}}/>}
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="buyContainer">
                        <div className="buy" 
                            style={{backgroundColor: currentUser ? currentUser.cart[mainResult.id]?'red':'' : (cartItemsArray.filter(e => e.productId === mainResult.id).length > 0) ?'red':''}} 
                            onClick={()=>{currentUser ? handleUpdateCart(currentUser,mainResult.id,1) : dispatch(addCartItem(cartItemsArray,mainResult.id,1))}}>
                            {currentUser ? currentUser.cart[mainResult.id]?'In cos':'Adauga in cos' : (cartItemsArray.filter(e => e.productId === mainResult.id).length > 0) ?'In cos':'Adauga in cos'}
                        </div>
                    </div>

                    <div className="ai-controls" style={{marginTop:'30px', borderTop:'1px solid #ddd', paddingTop:'20px'}}>
                        <button 
                            onClick={handleGenerateAI} 
                            disabled={loadingAI || isCooldown} 
                            style={{ width: '100%', padding: '15px', backgroundColor: isCooldown ? '#ccc' : '#000', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '5px' }}
                        >
                            {loadingAI ? "🤖 Styling Outfit..." : isCooldown ? "Wait..." : "✨ Complete Outfit (AI)"}
                        </button>
                        {aiStatus && <p style={{fontSize:'0.8rem', color:'#666', marginTop:'5px', textAlign:'center'}}>{aiStatus}</p>}
                    </div>

                    {recommendations.length > 0 && (
                        <div className="ai-results" style={{marginTop:'20px'}}>
                            <p style={{fontSize:'0.9rem', fontWeight:'bold', marginBottom:'10px', textAlign:'center'}}>STYLING SUGGESTIONS:</p>
                            <div style={{display:'flex', gap:'10px'}}>
                                {recommendations.map((rec, i) => (
                                    <Link key={i} to={`/2/item/gen=${rec.gen}&category=${rec.category[rec.category.length-1]}&name=${rec.name}&color=${rec.color}&id=${rec.id}&groupId=${rec.groupId}`} style={{textDecoration:'none', color:'black', width:'48%', background:'#f9f9f9', padding:'8px', borderRadius:'8px', border:'1px solid #eee'}}>
                                        <img src={getSafeImage(rec.image[0])} alt="" style={{width:'100%', height:'120px', objectFit:'cover', borderRadius:'4px'}} />
                                        <p style={{fontSize:'0.75rem', margin:'5px 0', height:'35px', overflow:'hidden'}}>{rec.name}</p>
                                        <p style={{fontSize:'0.85rem'}}><b>{rec.price} lei</b></p>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>:''}
    </>)
}

export default ItemPage;