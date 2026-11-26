"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../../lib/supabase/client";
import ProductCard from "../../../components/ProductCard";
import {Heart } from "lucide-react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [products, setProducts] = useState([]); 
  const [loading,setLoading]=useState(true);
  const [userId, setUserId] = useState(null);
  const supabase = createClient();
  const [cartItems,setCartItems]=useState([]);

useEffect(() => {
  let cancelled = false;

  async function loadFav() {
    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (cancelled) return;

      if (authError && authError.name !== "AuthSessionMissingError") {
        console.error(authError);
        return;
      }

      let favoriteIds = [];
      //let cartItems =[];

      // 1. Παίρνουμε τα αγαπημένα IDs
      if (user) {
        setUserId(user.id);
    const { data: favorites, error: favoritesError } = await supabase
      .from("favorites")
      .select("product_id")
      .eq("user_id", user.id);

    if (favoritesError) {
      console.error(favoritesError);
    } else {
      favoriteIds = (favorites ?? []).map(item => item.product_id);
    }

    const{data:cart,error:cart_error}= await supabase
      .from("carts")
      .select("*")
      .eq("user_id",user.id)
      .maybeSingle();

    if(cart_error){
      console.log(cart_error);
      return;
    }
    
    if (cart) {
      const { data: items, error: itemsError } = await supabase
        .from("cart_items")
        .select("variant_id, quantity")
        .eq("cart_id", cart.id);

      if (itemsError) {
        console.error("Error fetching cart items:", itemsError);
      } else {
        setCartItems(items ?? []);
      }
    }
  }else {
        setUserId(null);

        favoriteIds = JSON.parse(
          localStorage.getItem("favorites") || "[]"
        );
      }

      if (cancelled) return;

      setFavorites(favoriteIds);

      // 2. Αν δεν υπάρχουν αγαπημένα, δεν κάνουμε query
      if (favoriteIds.length === 0) {
        setProducts([]);
        return;
      }

      // 3. Κοινό query για τα προϊόντα
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          categories(slug),
          product_variants(id,size, stock),
           product_images(image_url, sort_order)
        `)
        .in("id", favoriteIds)
        .eq("is_active", true);

      if (cancelled) return;

      if (error) {
        console.error("Error loading products:", error);
        return;
      }

      // 4. Μετατροπή δεδομένων για το ProductCard
      const productsShow = (data ?? []).map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    originalPrice:
      product.original_price == null
        ? null
        : Number(product.original_price),
    category: product.categories?.slug,
    link: `/products/${product.slug}`,
    isFeatured: product.is_featured,
    sizes: (product.product_variants ?? [])
    .filter((variant) => variant.stock > 0)
    .map((variant) => ({
      id: variant.id,
      size: variant.size,
      stock:variant.stock
    })),
    isOutOfStock: (product.product_variants ?? [])
      .every((variant) => variant.stock === 0),
    images: [
    product.image,
      ...(product.product_images ?? [])
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(item => item.image_url)
    ].filter(Boolean),    
  }));

      setProducts(productsShow);

    } catch (error) {
      console.error("Error loading favorites:", error);

    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadFav();

  return () => {
    cancelled = true;
  };
}, []);

  if (loading) {
  return (
    <div className="loading-container">
      <LoaderCircle size={38} className="loading-spinner" />
      <p>Φόρτωση αγαπημένων...</p>
    </div>
  );
}
  function removeFavorite(productId) {
    setProducts(prev =>
      prev.filter(product => product.id !== productId)
    );
  }
  return (
    <main>
    {products.length > 0 ? <div className="favorite-container">
    <div className="favorite-grid">
      {products.map((product)=>(
        <ProductCard key={product.id} {...product} initialFavorite={true} userId={userId} onFavoriteRemoved={removeFavorite}
          initialCartItems={cartItems.filter((item) =>
                product.sizes.some((variant) => variant.id === item.variant_id))}
        />
      ))}
      
    </div>
    <Link href="/products" className="not-empty-favorite-btn">
         Ανακάλυψε προϊόντα
      </Link></div>:
      <div className="empty-favorite">
  <Heart size={48} strokeWidth={1.3} />

  <h2>Δεν έχεις ακόμη αγαπημένα προϊόντα</h2>

  <p>
    Ανακάλυψε τη συλλογή μας και αποθήκευσε
    τα προϊόντα που σου αρέσουν.
  </p>

  <Link href="/products" className="empty-favorite-btn">
    Ανακάλυψε προϊόντα
  </Link>
</div>
    }
    </main>
  );
}