
"use client";

import { useState,useEffect } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";
import {
  ArrowUp,
  ArrowDown
} from "lucide-react";

export default function HeroForm({ slides = {}, onSave }) {
  const [form, setForm] = useState({
    title:"",
    subtitle:"",
    subtitle2:"",
    description:"",
    image:"",
    button_text:"",
    button_link: "",
    position:1,
  });
  const supabase = createClient();
  const [localSlides, setLocalSlides] = useState(slides);
  const [newSlide,setNewSlide]= useState(false);

  useEffect(() => {
    setLocalSlides(slides);
  }, [slides]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave?.({
      ...form,
      position: Number(form.position),
    });
  }

  async function activeAdjust(slide) {
    const { error } = await supabase
      .from("hero_slides")
      .update({ is_active: !slide.is_active })
      .eq("id", slide.id);

    if (error) {
      console.error(error);
      return;
    }

    setLocalSlides((prev) =>
      prev.map((item) =>
        item.id === slide.id
          ? { ...item, is_active: !slide.is_active }
          : item
      )
    );
  }
  return (
  <div>

    <section className="old-slides">
      <h2>Υπάρχοντα Hero Slides</h2>

      {localSlides.length === 0 ? (
        <p>Δεν υπάρχουν Hero Slides.</p>
      ) : (
        localSlides.map((slide) => (
           <section className="hero" key={slide.id}
           style={{
              backgroundImage: `url("${slide.image}")`
            }}
            >
   
          <div className="hero-content" >

        <span className="hero-label">
          {slide.title}
        </span>

        <h1>
          {slide.subtitle}
          <br />
          {slide.subtitle2}
        </h1>

        <p>
          {slide.description}
        </p>

        <div className="hero-buttons">
          <Link href={slide.button_link} className="hero-btn-primary">
            {slide.button_text} →
          </Link>
        </div>
      </div>
      <button className={`active-adjust-button ${slide.is_active ? "active" : ""}`} onClick={()=>activeAdjust(slide)}>{slide.is_active?"Απενεργοποίηση":"Ενεργοποίηση"}</button>
      </section>  
        ))
      )}
    </section>
      <button className="open-new-slide" onClick={()=>setNewSlide(!newSlide)}>{newSlide ? "Κλείσιμο φόρμας" : "Προσθήκη Hero Slide"} {newSlide?<ArrowUp />:<ArrowDown />}</button>
    {newSlide && <form className="hero-form" onSubmit={handleSubmit}>
      

     <div className="hero-form-field">
        <label htmlFor="hero-title">Τίτλος</label>
        <input
          id="hero-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Νέα Συλλογή"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-subtitle">Υπότιτλος</label>
        <input
          id="hero-subtitle"
          name="subtitle"
          value={form.subtitle}
          onChange={handleChange}
          placeholder="Στυλ που"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-subtitle2">Δεύτερη γραμμή υπότιτλου</label>
        <input
          id="hero-subtitle2"
          name="subtitle2"
          value={form.subtitle2}
          onChange={handleChange}
          placeholder="ξεχωρίζει"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-description">Περιγραφή</label>
        <textarea
          id="hero-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Ανακάλυψε τις νέες αφίξεις"
          rows={3}
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-image">Εικόνα (URL ή διαδρομή)</label>
        <input
          id="hero-image"
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="/images/hero-fashion.png"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-button-text">Κείμενο κουμπιού</label>
        <input
          id="hero-button-text"
          name="button_text"
          value={form.button_text}
          onChange={handleChange}
          placeholder="Δες τη συλλογή"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-button-link">Σύνδεσμος κουμπιού</label>
        <input
          id="hero-button-link"
          name="button_link"
          value={form.button_link}
          onChange={handleChange}
          placeholder="/products"
        />
      </div>

      <div className="hero-form-field">
        <label htmlFor="hero-position">Σειρά εμφάνισης</label>
        <input
          id="hero-position"
          type="number"
          name="position"
          min="1"
          value={form.position}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="hero-form-submit">
        Αποθήκευση αλλαγών
      </button>
    </form>}
  </div>
  
  );
}
