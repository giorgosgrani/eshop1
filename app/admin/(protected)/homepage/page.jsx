"use client"
import { useEffect, useState } from "react";
import HeroForm from "../../adminComponents/HeroForm";
import FeaturedAdjust from "../../adminComponents/FeaturedAdjust";
import CategoryAdjust from "../../adminComponents/CategoryAdjust";
import { createClient } from "../../../../lib/supabase/client";

export default function HomepageAdmin() {
  const [adjust,setAdjust]=useState("");
  const supabase = createClient();
  const [slideData,setSlideData]=useState(null);
  
  
  useEffect(()=>{
    async function getSlides(){
      const{data:{user},error:user_error}= await supabase.auth.getUser();

      if(user_error){
        throw user_error;
      }
      const user_id=user.id;

      const { data, error } = await supabase
        .from("hero_slides")
        .select("*")
        .order("position", { ascending: true });

      if (error) throw error;

      setSlideData(data ?? []);
    }
    getSlides();
  },[]);
  return (
    <section className="homepage-admin">
      <header>
        <h1>Διαχείριση Αρχικής Σελίδας</h1>
        <p>Εδώ μπορείς να επεξεργαστείς το περιεχόμενο της αρχικής.</p>
      </header>

      <div className="homepage-admin-sections">
        {(!adjust || adjust === "hero") &&<section className="homepage-admin-card">
          <h2>Hero Slider</h2>
          <p>Διαχείριση των slides της αρχικής.</p>
          <button
            onClick={()=>
            {
              if(!adjust)
                setAdjust("hero");
              else
                return;
            }
            }
          >Διαχείριση</button>
        </section>}

        {(!adjust || adjust === "category") &&<section className="homepage-admin-card">
          <h2>Κατηγορίες</h2>
          <p>Ορισμός κατηγοριών και πως εμφανίζονται στην αρχική.</p>
          <button
            onClick={()=>
            {
              if(!adjust)
                setAdjust("category");
              else
                return;
            }
            }
          >Διαχείριση</button>
        </section>}

        {(!adjust || adjust === "products")&&<section className="homepage-admin-card">
          <h2>Προτεινόμενα Προϊόντα</h2>
          <p>Επιλογή προϊόντων για την αρχική.</p>
          <button
            onClick={()=>
            {
              if(!adjust)
                setAdjust("products");
              else
                return;
            }
            }
          >Διαχείριση</button>
        </section>}

        {(!adjust || adjust === "promo") &&<section className="homepage-admin-card">
          <h2>Promotional Banners</h2>
          <p>Επεξεργασία εικόνων και προσφορών.</p>
          <button>Διαχείριση</button>
        </section>}
      </div>
      {adjust==="hero" && <div className="homepage-content">
          <button className="close-button" onClick={()=>setAdjust("")} >Κλείσιμο επεξεργασίας</button>
          <HeroForm slides={slideData ?? []}/>
      </div>}

      {adjust==="products" && <div className="homepage-content">
          <button className="close-button" onClick={()=>setAdjust("")} >Κλείσιμο επεξεργασίας</button>
          <FeaturedAdjust/>
      </div>}

      {adjust==="category" && <div className="homepage-content">
          <button className="close-button" onClick={()=>setAdjust("")} >Κλείσιμο επεξεργασίας</button>
          <CategoryAdjust/>
      </div>}

    </section>

  );
}