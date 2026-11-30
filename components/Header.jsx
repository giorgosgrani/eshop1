
"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  UserRound,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronRight,
  ChevronDown
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { createClient } from "../lib/supabase/client";

export default function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const supabase = createClient();

  const [menuOpen, setMenuOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState(false);
  const [openSubcategory, setOpenSubcategory] = useState(null);

  const [categories, setCategories] = useState([]);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  const [user, setUser] = useState(null);
  const [signOff, setSignOff] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // Αναζήτηση προϊόντων
  useEffect(() => {
    async function searchProducts() {
      const { data, error } = await supabase.rpc(
        "search_products",
        {
          search_term: search
        }
      );

      if (error) {
        console.error(error);
        return;
      }

      setSearchResults(data ?? []);
    }

    if (search.trim()) {
      searchProducts();
    } else {
      setSearchResults([]);
    }
  }, [search]);

  // Εμφάνιση / απόκρυψη Header κατά το scroll
  useEffect(() => {
    function handleScroll() {
      const currentScrollY = Math.max(0, window.scrollY);
      const difference = currentScrollY - lastScrollY.current;

      if (currentScrollY < 80) {
        setHeaderVisible(true);
      } else if (difference > 5) {
        setHeaderVisible(false);
      } else if (difference < -5) {
        setHeaderVisible(true);
      }

      if (Math.abs(difference) > 5) {
        lastScrollY.current = currentScrollY;
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Έλεγχος συνδεδεμένου χρήστη
  useEffect(() => {
    async function checkUser() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      setUser(user);
    }

    checkUser();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Φόρτωση κατηγοριών από Supabase
  useEffect(() => {
    async function loadCat() {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });

      if (error) {
        console.error("Error retrieving categories:", error);
        return;
      }

      setCategories(data ?? []);
    }

    loadCat();
  }, []);

  // Μετρητής αγαπημένων
  useEffect(() => {
    async function updateFavoritesCount() {
      if (!user) {
        const favorites = JSON.parse(
          localStorage.getItem("favorites") || "[]"
        );

        setFavoritesCount(favorites.length);
        return;
      }

      const { data, error } = await supabase
        .from("favorites")
        .select("*")
        .eq("user_id", user.id);

      if (error) {
        console.error("Error retrieve favorites", error);
        return;
      }

      setFavoritesCount((data ?? []).length);
    }

    updateFavoritesCount();

    window.addEventListener(
      "favoritesChanged",
      updateFavoritesCount
    );

    return () => {
      window.removeEventListener(
        "favoritesChanged",
        updateFavoritesCount
      );
    };
  }, [user?.id]);

  // Μετρητής καλαθιού
  useEffect(() => {
    async function updateCartCount() {
      if (!user) {
        const guestCart = JSON.parse(
          localStorage.getItem("guest-cart") || "[]"
        );

        const total = (guestCart ?? []).reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        setCartCount(total);
        return;
      }

      const { data: cart, error: cartError } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (cartError) {
        console.error("Error retrieving cart:", cartError);
        return;
      }

      if (!cart) {
        setCartCount(0);
        return;
      }

      const { data, error } = await supabase
        .from("cart_items")
        .select("quantity")
        .eq("cart_id", cart.id);

      if (error) {
        console.error("Error retrieving cart items:", error);
        return;
      }

      const total = (data ?? []).reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      setCartCount(total);
    }

    updateCartCount();

    window.addEventListener(
      "cartChanged",
      updateCartCount
    );

    return () => {
      window.removeEventListener(
        "cartChanged",
        updateCartCount
      );
    };
  }, [user?.id]);

  // Κλείσιμο mobile menu όταν αλλάζει η σελίδα
  useEffect(() => {
    setOpenCategories(false);
    setOpenSubcategory(null);
    setMenuOpen(false);
  }, [pathname, searchParams]);

  // Κύριες κατηγορίες
  const parentCategories = categories.filter(
    (category) => category.parent_id == null
  );

  // Εύρεση υποκατηγοριών
  function getSubcategories(categoryId) {
    return categories.filter(
      (category) => category.parent_id === categoryId
    );
  }

  // Εναλλαγή μενού μόνο για mobile
  function toggleCategories() {
    if (window.matchMedia("(max-width: 768px)").matches) {
      setOpenCategories((prev) => !prev);
      setOpenSubcategory(null);
    }
  }

  function toggleSubcategory(categoryId) {
    setOpenSubcategory((prev) =>
      prev === categoryId ? null : categoryId
    );
  }

  function closeMenus() {
    setOpenCategories(false);
    setOpenSubcategory(null);
    setMenuOpen(false);
  }

  const firstLetter = user?.user_metadata?.first_name
    ?.charAt(0)
    .toUpperCase();

  // Αποσύνδεση
  async function handleLogOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
      return;
    }

    localStorage.removeItem("guest-cart");
    localStorage.removeItem("favorites");

    setSignOff(false);
    router.replace("/");
  }

  return (
    <header
      className={`site-header ${
        headerVisible ? "" : "header-hidden"
      }`}
    >
      <div className="header-container">

        <Link className="logo" href="/">
          Eshop logo
        </Link>

        <nav
          id="main-navigation"
          className={`nav-links ${
            menuOpen ? "nav-open" : ""
          }`}
        >
          <Link
            href="/"
            className={pathname === "/" ? "selected" : ""}
          >
            Αρχική
          </Link>

          <Link
            href="/products"
            className={
              pathname === "/products" ? "selected" : ""
            }
          >
            Όλα τα προϊόντα
          </Link>

          {/* Κατηγορίες και υποκατηγορίες */}
          <div className="categories-wrapper">

            <button
              type="button"
              className="categories-trigger"
              onClick={toggleCategories}
              aria-expanded={openCategories}
              aria-controls="header-categories-dropdown"
            >
              Κατηγορίες
              <ChevronDown
                size={15}
                className="categories-trigger-icon"
              />
            </button>

            <div
              id="header-categories-dropdown"
              className={`categoriesDrop ${
                openCategories ? "openCategoriesMenu" : ""
              }`}
            >
              {parentCategories.map((category) => {
                const subcategories = getSubcategories(
                  category.id
                );

                const hasChildren =
                  subcategories.length > 0;

                return (
                  <div
                    className="category-item"
                    key={category.id}
                  >
                    <div className="category-main">

                      <Link
                        href={`/products?category=${category.slug}`}
                        onClick={closeMenus}
                        className="category-parent-link"
                      >
                        {category.name}
                      </Link>

                      {hasChildren && (
                        <button
                          type="button"
                          className="subcategory-toggle"
                          aria-label={`Εμφάνιση υποκατηγοριών ${category.name}`}
                          aria-expanded={
                            openSubcategory === category.id
                          }
                          onClick={() =>
                            toggleSubcategory(category.id)
                          }
                        >
                          <ChevronRight size={17} />
                        </button>
                      )}

                      {hasChildren && (
                        <ChevronRight
                          size={16}
                          className="desktop-category-arrow"
                        />
                      )}

                    </div>

                    {hasChildren && (
                      <div
                        className={`subcategory-menu ${
                          openSubcategory === category.id
                            ? "subcategory-open"
                            : ""
                        }`}
                      >
                        <Link
                          href={`/products?category=${category.slug}`}
                          className="subcategory-all"
                          onClick={closeMenus}
                        >
                          Όλα τα {category.name}
                        </Link>

                        {subcategories.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/products?category=${sub.slug}`}
                            onClick={closeMenus}
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>

          </div>

          <Link
            href="/discounts"
            className={
              pathname === "/discounts" ? "selected" : ""
            }
          >
            Προσφορές
          </Link>

          <Link
            href="/contact"
            className={
              pathname === "/contact" ? "selected" : ""
            }
          >
            Επικοινωνία
          </Link>
        </nav>

        {/* Αναζήτηση */}
        <div className="header-search">
          <Search size={20} className="search-icon" />

          <input
            type="search"
            placeholder="Αναζήτηση προϊόντων..."
            aria-label="Αναζήτηση προϊόντων"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <div className="search-dropdown">
              {searchResults.map((result) => (
                <div
                  className="result-row"
                  key={result?.id}
                >
                  <Link href="/products">
                    {result.name}
                    <b>{result.price} €</b>
                  </Link>

                  <img
                    src={result.image}
                    alt={result.name}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Header actions */}
        <div className="header-actions">

          {user && firstLetter && (
            <div className="account-wrapper">
              <button
                type="button"
                className="user-avatar"
                onClick={() =>
                  setSignOff((prev) => !prev)
                }
                aria-expanded={signOff}
              >
                {firstLetter}
              </button>

              {signOff && (
                <div className="signOff-drop">
                  <button
                    type="button"
                    onClick={handleLogOut}
                  >
                    Αποσύνδεση
                  </button>
                </div>
              )}
            </div>
          )}

          {!user && (
            <div className="accountdrop-wrapper">
              <div
                className={`header-action ${
                  pathname === "/register" ||
                  pathname === "/login"
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  setAccountOpen((prev) => !prev)
                }
              >
                <UserRound size={22} />
                <span>Λογαριασμός</span>
              </div>

              <div
                className={`account-drop ${
                  accountOpen ? "account-open" : ""
                }`}
              >
                <Link href="/login">Σύνδεση</Link>
                <Link href="/register">Εγγραφή</Link>
              </div>
            </div>
          )}

          <Link
            href="/favorites"
            className={
              pathname === "/favorites"
                ? "selected"
                : "header-action"
            }
          >
            <Heart size={22} />
            <span>Αγαπημένα ({favoritesCount})</span>
          </Link>

          <Link
            href="/cart"
            className={
              pathname === "/cart"
                ? "selected"
                : "header-action"
            }
          >
            <ShoppingCart size={22} />
            <span>Καλάθι ({cartCount})</span>
          </Link>

        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="mobile-menu-button"
          aria-label={
            menuOpen ? "Κλείσιμο μενού" : "Άνοιγμα μενού"
          }
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setOpenCategories(false);
            setOpenSubcategory(null);
          }}
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>

      </div>
    </header>
  );
}
