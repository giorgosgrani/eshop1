"use client"

import { useEffect, useState } from "react";
import { createClient } from "../../../lib/supabase/client"

export default function FeaturedAdjust(){
  const supabase = createClient();
  const [products,setProducts]=useState([]);
  useEffect(()=>{
    async function loadProducts(){
      const{data:products,error}=await supabase
        .from("products")
        .select("*")
        .eq("is_active",true);

      if(error){
        throw error;
      }
      setProducts(products); 
    }
    loadProducts();
  },[]);

  async function featuredChange(product){
      const{data,error}=await supabase
        .from("products")
        .update({ is_featured:  !product.is_featured })
        .eq("id",product.id)
        .select();

      if(error){
        console.error(error);
        return;
      }
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id
          ? { ...item, is_featured: !product.is_featured }
          : item
      )
    );  
  }
  return (
    <div className="featured-products-adjust">
      {products.map((product) => (
        <div className="product-card" key={product.id}>
          <div
            className="product-image"
            style={{
              backgroundImage: `url("${product.image}")`,
            }}
          />

          <div className="product-details">
            <span>{product.name}</span>

            <span>
              {product.price} €
              {product.original_price != null && (
                <span className="original-price">
                  {product.original_price} €
                </span>
              )}
              
            </span>
            <button onClick={()=>featuredChange(product)} className={`featured-button ${!product.is_featured?"active":""}`}>{!product.is_featured?"Προσθήκη":"Αφαίρεση"}</button>
          </div>
        </div>
      ))}
    </div>
  );
  
}