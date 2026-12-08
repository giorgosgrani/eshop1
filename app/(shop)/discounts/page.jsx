
import { createClient } from "../../../lib/supabase/server";
import ProductCard from "../../../components/ProductCard";
import ProductFilters from "../../../components/ProductFilters";
import { Suspense } from "react";
import ProductSort from "../../../components/ProductSort";

export default async function Discounts({ searchParams }) {
  const { category, price, size ,sort } = await searchParams;

  // 1. Δημιουργούμε τον Supabase client στον server
  const supabase = await createClient();

  // 2. Φέρνουμε τα ενεργά προϊόντα από τη βάση
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      categories(slug),
      product_variants(id,size, stock),
      product_images(image_url, sort_order)
    `)
    .eq("is_active", true)
    .not("original_price", "is", null);

  if (error) {
    console.error("Error fetching products:", error.message);
    return <p>Πρόβλημα κατά τη φόρτωση προϊόντων.</p>;
  }

  const { data: { user } } = await supabase.auth.getUser();

  let favoriteIds = [];
  let cartItems =[];

  if (user) {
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
        cartItems = items ?? [];
      }
    }
  }

  // 3. Προσαρμόζουμε τα δεδομένα στο ProductCard
  const products = (data ?? []).map((product) => ({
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
    .sort((a, b) => a.id - b.id)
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

  // 4. Φιλτράρουμε πρώτα την κατηγορία
  const categoryProducts = products.filter(
    (product) => !category || product.category === category
  );

  // 5. Βρίσκουμε τη μέγιστη τιμή της κατηγορίας
  const maxPriceStart = Math.ceil(
    Math.max(0, ...categoryProducts.map((product) => product.price))
  );

  // 6. Εφαρμόζουμε τα υπόλοιπα φίλτρα
  const filteredProducts = categoryProducts.filter((product) => {
    const matchesPrice =
      !price || product.price <= Number(price);

    const matchesSize =
    !size ||
    size === "all" ||
    product.sizes.some((variant) => variant.size === size);

    return matchesPrice && matchesSize;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === "asc") return a.price - b.price;
    if (sort === "desc") return b.price - a.price;
    return 0;
  });

  return (
    <main className="products-page">
      <h1>Τα προϊόντα μας</h1>

      <div className="productpage-header">
        <p>{filteredProducts.length} προϊόντα</p>

        <Suspense fallback={null}>
          <ProductSort type="discounts"/>
        </Suspense>
      </div>

      <div className="products-layout">
        <Suspense fallback={<p>Φόρτωση φίλτρων...</p>}>
          <ProductFilters maxPriceStart={maxPriceStart} type="discounts"/>
        </Suspense>

        <div className="products-grid">
          {sortedProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              {...product} 
              initialFavorite={favoriteIds.includes(product.id)}
              userId={user?.id ?? null}
              initialCartItems={cartItems.filter((item) =>
                product.sizes.some((variant) => variant.id === item.variant_id))}
              />
          ))}
        </div>
      </div>
    </main>
  );
}
