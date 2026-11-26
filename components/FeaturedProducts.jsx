
"use client";

import ProductCard from "./ProductCard";
import { useRef, useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "../lib/supabase/client";

export default function FeaturedProducts() {
  const carouselRef = useRef(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function fetchProducts() {
      const supabase = createClient();

      // 1. Φέρνουμε τα προτεινόμενα προϊόντα
      const { data, error } = await supabase
        .from("products")
        .select(`
          id,
          name,
          slug,
          price,
          original_price,
          image,
          is_featured,
          product_variants (
            id,
            size,
            stock
          ),
          product_images (
            image_url,
            sort_order
          )
        `)
        .eq("is_featured", true)
        .eq("is_active", true);

      if (error) {
        console.error("Σφάλμα Supabase:", error.message);
        return;
      }

      // 2. Ελέγχουμε τον συνδεδεμένο χρήστη
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError && userError.name !== "AuthSessionMissingError") {
        console.error("Error retrieving user:", userError);
      }

      let favoriteIds = [];
      let cartItems = [];

      // 3. Αν υπάρχει χρήστης, φέρνουμε αγαπημένα και καλάθι
      if (user) {
        const {
          data: favorites,
          error: favoritesError
        } = await supabase
          .from("favorites")
          .select("product_id")
          .eq("user_id", user.id);

        if (favoritesError) {
          console.error("Error fetching favorites:", favoritesError);
        } else {
          favoriteIds = (favorites ?? []).map(
            (item) => item.product_id
          );
        }

        const {
          data: cart,
          error: cartError
        } = await supabase
          .from("carts")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (cartError) {
          console.error("Error fetching cart:", cartError);
        } else if (cart) {
          const {
            data: items,
            error: itemsError
          } = await supabase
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

      // 4. Προσαρμόζουμε τα δεδομένα για το ProductCard
      const formattedProducts = (data ?? []).map((product) => {
        const variants = product.product_variants ?? [];

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: Number(product.price),
          originalPrice:
            product.original_price == null
              ? null
              : Number(product.original_price),

          link: `/products/${product.slug}`,
          isFeatured: product.is_featured,

          sizes: variants
            .filter((variant) => variant.stock > 0)
            .map((variant) => ({
              id: variant.id,
              size: variant.size,
              stock: variant.stock
            })),

          isOutOfStock:
            variants.length === 0 ||
            variants.every((variant) => variant.stock <= 0),

          images: [
            product.image,
            ...(product.product_images ?? [])
              .sort((a, b) => a.sort_order - b.sort_order)
              .map((item) => item.image_url)
          ].filter(Boolean),

          userId: user?.id ?? null,

          initialFavorite: favoriteIds.includes(product.id),

          initialCartItems: cartItems.filter((item) =>
            variants.some(
              (variant) => variant.id === item.variant_id
            )
          )
        };
      });

      // 5. Ενημερώνουμε το state
      setProducts(formattedProducts);
    }

    fetchProducts();
  }, []);

  const moveCarousel = (direction) => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const card = carousel.querySelector(".product-card");

    if (!card) return;

    const gap =
      parseFloat(getComputedStyle(carousel).columnGap) || 0;

    const distance =
      card.getBoundingClientRect().width + gap;

    carousel.scrollBy({
      left: direction * distance,
      behavior: "smooth"
    });
  };

  return (
    <div className="featuredSection">
      <div className="featured-top">
        <h2>Προτεινόμενα προϊόντα</h2>

        <div className="featured-arrows">
          <button
            type="button"
            className="category-prev"
            onClick={() => moveCarousel(-1)}
            aria-label="Προηγούμενο προϊόν"
          >
            <ArrowLeft size={22} />
          </button>

          <button
            type="button"
            className="category-next"
            onClick={() => moveCarousel(1)}
            aria-label="Επόμενο προϊόν"
          >
            <ArrowRight size={22} />
          </button>
        </div>
      </div>

      <div className="featured-wrapper" ref={carouselRef}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            {...product}
          />
        ))}
      </div>
    </div>
  );
}
