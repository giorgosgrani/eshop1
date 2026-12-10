"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Truck,
  Banknote,
  ShieldCheck,
  ShoppingBag,
  CreditCardCheck,
  Store
} from "lucide-react";
import { useState,useEffect } from "react";
import { createClient } from "../lib/supabase/client";
export default function Checkout({ setCheckOut , cart}) {
  useEffect(()=>{
    console.log(cart);
  },[]);

  const [coupon,setCoupon]=useState("");
  const [discount,setDiscount]=useState(null);
  const [message,setMessage]=useState("");
  
  function showMessage(text) {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 2000);
  }
  //const [subTotal,setSubTotal]=useState(null);
  let subTotal = cart.reduce(
  (total, item) => total + item.quantity * item.price,
  0
).toFixed(2);
const total=subTotal -discount + 3.5;

const supabase = createClient();

async function applyDiscount(){
   const {data,error}=await supabase
    .from("coupons")
    .select("*")
    .eq("is_active",true);

    if(error){
      console.error(error);
      
      return;
    }
    

    const codeCheck = data.find((coup)=>coup.code === coupon);
    if(!codeCheck){
      showMessage("Ο κωδικός δεν είναι έγκυρος ή έχει λήξει");
      setDiscount(0);
      return;
    }
    else{
      if(codeCheck.discount_type==="percent"){
        setDiscount(subTotal * (codeCheck.discount_value / 100));
      }
      else{
        setDiscount(Math.min(subTotal, codeCheck.discount_value));
      }
      showMessage("Εφαρμόστηκε έκπτωση");
    }
}
  return (
    <main className="checkout-page">

      <div className="checkout-heading">
        <div className="checkout-steps">
          <button onClick={() => setCheckOut(false)}>Καλάθι</button>
          <ChevronRight size={16} />
          <span className="checkout-step-active">Checkout</span>
          <ChevronRight size={16} />
          <span>Επιβεβαίωση</span>
        </div>

        <h1>Ολοκλήρωση παραγγελίας</h1>
        <p>Συμπλήρωσε τα στοιχεία σου για να ολοκληρώσεις την αγορά σου.</p>
      </div>

      <form className="checkout-layout">

        <div className="checkout-information">

          {/* Στοιχεία επικοινωνίας */}

          <section className="checkout-section">
            <h2>Στοιχεία επικοινωνίας</h2>

            <div className="checkout-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="example@email.com"
                required
              />
            </div>

            <div className="checkout-form-row">

              <div className="checkout-field">
                <label htmlFor="first_name">Όνομα</label>
                <input
                  id="first_name"
                  type="text"
                  name="first_name"
                  autoComplete="given-name"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="last_name">Επώνυμο</label>
                <input
                  id="last_name"
                  type="text"
                  name="last_name"
                  autoComplete="family-name"
                  required
                />
              </div>

            </div>

            <div className="checkout-field">
              <label htmlFor="phone">Τηλέφωνο</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                required
              />
            </div>
          </section>

          {/* Διεύθυνση αποστολής */}

          <section className="checkout-section">
            <h2>Διεύθυνση αποστολής</h2>

            <div className="checkout-field">
              <label htmlFor="street">Οδός και αριθμός</label>
              <input
                id="street"
                type="text"
                name="street"
                autoComplete="address-line1"
                required
              />
            </div>

            <div className="checkout-form-row">

              <div className="checkout-field">
                <label htmlFor="city">Πόλη</label>
                <input
                  id="city"
                  type="text"
                  name="city"
                  autoComplete="address-level2"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="postal_code">
                  Ταχυδρομικός κώδικας
                </label>
                <input
                  id="postal_code"
                  type="text"
                  name="postal_code"
                  autoComplete="postal-code"
                  required
                />
              </div>

            </div>

            <div className="checkout-field">
              <label htmlFor="country">Χώρα</label>
              <select
                id="country"
                name="country"
                defaultValue="GR"
              >
                <option value="GR">Ελλάδα</option>
              </select>
            </div>

          </section>

          {/* Τρόπος αποστολής */}

          <section className="checkout-section">
            <h2>Τρόπος αποστολής</h2>

            <label className="checkout-option">
              <input
                type="radio"
                name="shipping_method"
                value="courier"
                defaultChecked
              />

              <Truck size={24} />

              <div className="checkout-option-info">
                <strong>Αποστολή με Courier</strong>
                <p>Παράδοση στη διεύθυνσή σου</p>
              </div>

              <strong>3,50 €</strong>
            </label>

            <label className="checkout-option">
              <input
                type="radio"
                name="shipping_method"
                value="take-away"
                defaultChecked
              />

              <Store size={24} />

              <div className="checkout-option-info">
                <strong>Παραλαβή από το κατάστημα</strong>
                <p>Άμεση παραλαβή από τον χώρο μας</p>
              </div>

              <strong>ΔΩΡΕΑΝ</strong>
            </label>
          </section>

          {/* Τρόπος πληρωμής */}

          <section className="checkout-section">
            <h2>Τρόπος πληρωμής</h2>

            <label className="checkout-option">
              <input
                type="radio"
                name="payment_method"
                value="cash_on_delivery"
                defaultChecked
              />

              <Banknote size={24} />

              <div className="checkout-option-info">
                <strong>Αντικαταβολή</strong>
                <p>Πληρωμή κατά την παράδοση</p>
              </div>
            </label>

            <label className="checkout-option">
              <input
                type="radio"
                name="payment_method"
                value="card"
                
              />

              <CreditCardCheck size={24} />

              <div className="checkout-option-info">
                <strong>Κάρτα</strong>
                <p>Πληρωμή με χρεωστική ή πιστωτική κάρτα</p>
              </div>
            </label>

          </section>

          {/* Σχόλια παραγγελίας */}

          <section className="checkout-section">
            <h2>Σχόλια παραγγελίας</h2>

            <div className="checkout-field">
              <textarea
                name="notes"
                rows={4}
                placeholder="Πρόσθεσε τυχόν πληροφορίες για την παραγγελία σου (προαιρετικά)"
              />
            </div>
          </section>

          <Link href="/cart" className="checkout-back">
            <ArrowLeft size={18} />
            Επιστροφή στο καλάθι
          </Link>

        </div>

        {/* Σύνοψη παραγγελίας */}

        <aside className="checkout-summary">

          <div className="checkout-summary-heading">
            <ShoppingBag size={24} />
            <h2>Σύνοψη παραγγελίας</h2>
          </div>

          <div className="checkout-products">
            {
              cart.map((item)=>
              <article key={item.variant_id}  className="checkout-product">

              <div className="checkout-product-image">
                <img src={item.image} />
              </div>

              <div className="checkout-product-info">
                <h3>{item.name}</h3>
                <p>Μέγεθος: {item.size}</p>
                <p>Ποσότητα: {item.quantity}</p>
              </div>

              <strong>{(item.quantity * item.price).toFixed(2)} €</strong>

            </article>)
            }           

          </div>

          {/* Εκπτωτικό κουπόνι */}

          <div className="checkout-coupon">
            <input
              type="text"
              name="coupon"
              placeholder="Κωδικός έκπτωσης"
              value={coupon}
              onChange={(e)=>setCoupon(e.target.value)}
            />

            <button type="button"
              onClick={()=>applyDiscount()}
            >
              Εφαρμογή
            </button>
          </div>

          {/* Ανάλυση κόστους */}

          <div className="checkout-costs">

            <div className="checkout-summary-row">
              <span>Υποσύνολο</span>
              <strong>{Number(subTotal).toFixed(2)} €</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Μεταφορικά</span>
              <strong>3,50 €</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Έκπτωση</span>
              <strong>{discount} €</strong>
            </div>
            {message && 
              <div> 
                {message}
              </div>}
          </div>

          <div className="checkout-total">
            <strong>Σύνολο</strong>
            <strong>{total.toFixed(2)} €</strong>
          </div>

          <label className="checkout-terms">
            <input type="checkbox" required />

            <span>
              Αποδέχομαι τους{" "}
              <Link href="/extras?type=terms">
                όρους χρήσης
              </Link>{" "}
              και την{" "}
              <Link href="/extras?type=privacy">
                πολιτική απορρήτου
              </Link>.
            </span>
          </label>

          <button
            type="button"
            className="checkout-submit"
          >
            Υποβολή παραγγελίας
          </button>

          <div className="checkout-secure">
            <ShieldCheck size={18} />
            <span>Ασφαλής παραγγελία</span>
          </div>

        </aside>

      </form>

    </main>
  );
}