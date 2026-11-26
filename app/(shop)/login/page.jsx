
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { createClient } from "../../../lib/supabase/client";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loginRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error(error);
        return;
      }

      if (data.session) {
        router.replace("/");
      }
    }

    checkSession();
  }, [router]);

  async function getCartId(userId, supabase) {
    const { data: cart, error: cartError } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (cartError) {
      throw cartError;
    }

    if (cart) {
      return cart.id;
    }

    const { data: newCart, error: newCartError } = await supabase
      .from("carts")
      .insert({
        user_id: userId
      })
      .select("id")
      .single();

    if (newCartError) {
      throw newCartError;
    }

    return newCart.id;
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (loginRef.current) return;

    loginRef.current = true;
    setIsLoading(true);
    setMessage("");

    const supabase = createClient();

    try {
      // 1. Σύνδεση χρήστη
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setMessage("Λάθος email ή κωδικός.");
        return;
      }

      const userId = data.user.id;

      //2.2 Ανάκτηση τα ids των favorites του guest
      const favoritesGuest = JSON.parse(
        localStorage.getItem("favorites") || "[]"
      );
      if (!Array.isArray(favoritesGuest)) {
        throw new Error("Μη έγκυρα δεδομένα guest cart.");
      }
      const favorites= favoritesGuest.map((item)=>{
        return{
          user_id:userId,
          product_id:item
        }
      });
      if(favorites.length>0){
        
        const{error}= await supabase
        .from("favorites")
        .upsert(favorites,{
          onConflict:"user_id,product_id",
          ignoreDuplicates: true
        });

        if(error){
          throw error;
        }
         localStorage.removeItem("favorites");

        window.dispatchEvent(new Event("favoritesChanged"));

      }

      // 2. Ανάκτηση guest cart
      const guestCart = JSON.parse(
        localStorage.getItem("guest-cart") || "[]"
      );

      if (!Array.isArray(guestCart)) {
        throw new Error("Μη έγκυρα δεδομένα guest cart.");
      }

      // 3. Merge μόνο αν υπάρχουν guest προϊόντα
      if (guestCart.length > 0) {

        const cartId = await getCartId(userId, supabase);

        // 4. Υπάρχοντα προϊόντα χρήστη
        const {
          data: existingCart,
          error: existingCartError
        } = await supabase
          .from("cart_items")
          .select("variant_id, quantity")
          .eq("cart_id", cartId);

        if (existingCartError) {
          throw existingCartError;
        }

        // 5. IDs των guest προϊόντων
        const varIds = guestCart.map(
          (item) => item.variant_id
        );

        // 6. Ανάκτηση stock
        const {
          data: variants,
          error: variantError
        } = await supabase
          .from("product_variants")
          .select("id, stock")
          .in("id", varIds);

        if (variantError) {
          throw variantError;
        }

        // 7. Έλεγχος ότι υπάρχουν όλες οι παραλλαγές
        const missingVariant = varIds.some(
          (id) => !variants.some((v) => v.id === id)
        );

        if (missingVariant) {
          throw new Error(
            "Κάποια προϊόντα δεν είναι πλέον διαθέσιμα."
          );
        }

        let stockAdjusted = false;

        // 8. Υπολογισμός τελικών ποσοτήτων
        const items = guestCart.map((item) => {

          const existingItem = existingCart.find(
            (cartItem) =>
              cartItem.variant_id === item.variant_id
          );

          const selectedVariant = variants.find(
            (v) => v.id === item.variant_id
          );

          const totalQuantity = existingItem
            ? existingItem.quantity + item.quantity
            : item.quantity;

          // Δεν επιτρέπουμε ποσότητα πάνω από stock
          const finalQuantity = Math.min(
            totalQuantity,
            Math.max(0, selectedVariant.stock)
          );

          if (finalQuantity < totalQuantity) {
            stockAdjusted = true;
          }

          return {
            cart_id: cartId,
            variant_id: item.variant_id,
            quantity: finalQuantity
          };
        });

        // 9. Κρατάμε προϊόντα με διαθέσιμο stock
        const availableItems = items.filter(
          (item) => item.quantity > 0
        );

        // 10. Εντοπίζουμε προϊόντα με μηδενικό stock
        const unavailableIds = items
          .filter((item) => item.quantity === 0)
          .map((item) => item.variant_id);

        // 11. Μαζικό upsert
        if (availableItems.length > 0) {
          const { error: upsertError } = await supabase
            .from("cart_items")
            .upsert(availableItems, {
              onConflict: "cart_id,variant_id"
            });

          if (upsertError) {
            throw upsertError;
          }
        }

        // 12. Διαγράφουμε τυχόν υπάρχουσες εγγραφές
        // που έχουν πλέον μηδενικό stock
        if (unavailableIds.length > 0) {
          const { error: deleteError } = await supabase
            .from("cart_items")
            .delete()
            .eq("cart_id", cartId)
            .in("variant_id", unavailableIds);

          if (deleteError) {
            throw deleteError;
          }
        }

        // 13. Καθαρισμός guest cart μετά την επιτυχία
        localStorage.removeItem("guest-cart");

        window.dispatchEvent(new Event("cartChanged"));

        if (stockAdjusted) {
          console.info(
            "Ορισμένες ποσότητες προσαρμόστηκαν στο διαθέσιμο stock."
          );
        }
      }

      setMessage("Επιτυχής σύνδεση.");

      router.replace("/");
      router.refresh();

    } catch (error) {
      console.error("Login/cart merge error:", error);

      setMessage(
        error.message === "Κάποια προϊόντα δεν είναι πλέον διαθέσιμα."
          ? error.message
          : "Η σύνδεση πραγματοποιήθηκε, αλλά δεν ολοκληρώθηκε η μεταφορά του καλαθιού."
      );

    } finally {
      loginRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-container">
        <h1>Καλώς ήρθες ξανά</h1>

        <span>
          Συνδέσου στον λογαριασμό σου για να συνεχίσεις
          τις αγορές σου.
        </span>

        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Κωδικός πρόσβασης"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="register-button"
            disabled={isLoading}
          >
            {isLoading ? "Σύνδεση..." : "Σύνδεση"}
          </button>

          {message && (
            <div className="login-message">
              {message}
            </div>
          )}
        </form>

        <div className="login-register-link">
          Δεν έχεις λογαριασμό;{" "}
          <Link href="/register">Κάνε εγγραφή</Link>
        </div>
      </div>
    </main>
  );
}
