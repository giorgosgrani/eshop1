"use client"
import Link from "next/link";
import {
  ShoppingCart,
  Users,
  HandCoins,
  Package
} from "lucide-react";
import SalesChart from "../adminComponents/SalesChart";
import { createClient } from "../../../lib/supabase/client";
import { useEffect,useState } from "react";


export default function Admin(){
  const [message, setMessage] = useState("");
  const supabase = createClient();
  const [name,setName]=useState("");
  useEffect(()=>{
    async function checkName(){
      const {data:{user},error:userError}= await supabase.auth.getUser();

      if(userError){
        throw userError;
      }

      const {data:name,error:error_name}= await supabase
      .from("profiles")
      .select("full_name")
      .eq("id",user.id)
      .single();

      if(error_name){
        throw error_name;
      }
      setName(name.full_name);
    }
    checkName();
  },[]);
  return(
    <>
      <header className="admin-welcome">
        <h1>Καλωσόρισες {name} 👋</h1>
        <p>Εδώ μπορείς να διαχεριστείς το κατάστημα σου.</p>
      </header>
      
      <section className="statistics">
      <div className="statistics-card">
        <ShoppingCart size={30} color="blue"/>
        <div>
          <p>Συνολικές Παραγγελίες</p>
          <h3>142</h3>
        </div>
      </div>

      <div className="statistics-card">
        <HandCoins size={30} color="green"/>
        <div>
          <p>Συνολικός Τζίρος</p>
          <h3>8.430 €</h3>
        </div>
      </div>

      <div className="statistics-card">
        <Users size={30} color="red"/>
        <div>
          <p>Πελάτες</p>
          <h3>46</h3>
        </div>
      </div>

      <div className="statistics-card">
        <Package size={30} color="purple"/>
        <div>
          <p>Σύνολο Προιόντων</p>
          <h3>142</h3>
        </div>
      </div>
      </section>


      <section className="admin-dashboard-grid">

        {/* Πωλήσεις */}
        <div className="admin-dashboard-card sales-chart">
          <div className="admin-card-header">
            <h2>Πωλήσεις</h2>
          </div>

          <div className="sales-chart-content">
            <SalesChart />
          </div>
        </div>

        {/* Κορυφαία προϊόντα */}
        <div className="admin-dashboard-card top-products">
          <div className="admin-card-header">
            <h2>Κορυφαία Προϊόντα</h2>
            <Link href="/admin/products">Προβολή όλων</Link>
          </div>

          <div className="top-products-list">
            {/* Εδώ θα εμφανίζονται τα δημοφιλέστερα προϊόντα */}
          </div>
        </div>

        {/* Πρόσφατες παραγγελίες */}
        <div className="admin-dashboard-card recent-orders">
          <div className="admin-card-header">
            <h2>Πρόσφατες Παραγγελίες</h2>
            <Link href="/admin/orders">Προβολή όλων</Link>
          </div>

          <div className="recent-orders-content">
            {/* Εδώ θα προσθέσουμε τον πίνακα παραγγελιών */}
          </div>
        </div>

        {/* Ειδοποιήσεις */}
        <div className="admin-dashboard-card admin-notifications">
          <div className="admin-card-header">
            <h2>Ειδοποιήσεις</h2>
          </div>

          <div className="notifications-list">
            {/* Εδώ θα εμφανίζονται οι ειδοποιήσεις */}
          </div>
        </div>

      </section>

      
    </>
  );
}