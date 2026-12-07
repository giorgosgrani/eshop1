
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";
import { ArrowUp, ArrowDown } from "lucide-react";

export default function HeroForm({ slides = [] }) {
  const initialForm = {
    title: "",
    subtitle: "",
    subtitle2: "",
    description: "",
    button_text: "",
    button_link: "",
    position: 1,
    text_color: "black",
  };

  const [form, setForm] = useState(initialForm);
  const supabase = createClient();

  
  const [localSlides, setLocalSlides] = useState(slides);
  const [newSlide, setNewSlide] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading,setLoading]=useState(false);

  useEffect(() => {
    setLocalSlides(slides);
    console.log(slides);
  }, [slides]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  async function deleteSlide(slide) {
    const confirmDelete = window.confirm(
      "Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτό το slide;"
    );

    if (!confirmDelete) return;

    setLoading(true);

    try {
      // 1. Διαγραφή του slide από το Supabase
      const { error } = await supabase
        .from("hero_slides")
        .delete()
        .eq("id", slide.id);

      if (error) throw error;

      // 2. Βρίσκουμε τα slides που βρίσκονται μετά από αυτό
      const slidesToUpdate = localSlides
        .filter(item => item.position > slide.position)
        .sort((a, b) => a.position - b.position);

      // 3. Μειώνουμε το position τους κατά 1 στο Supabase
      for (const item of slidesToUpdate) {
        const { error: updateError } = await supabase
          .from("hero_slides")
          .update({ position: item.position - 1 })
          .eq("id", item.id);

        if (updateError) throw updateError;
      }

      // 4. Ενημερώνουμε το React state
      setLocalSlides(prev =>
        prev
          .filter(item => item.id !== slide.id)
          .map(item => ({
            ...item,
            position:
              item.position > slide.position
                ? item.position - 1
                : item.position
          }))
      );

    } catch (error) {
      console.error("Σφάλμα διαγραφής:", error);
      alert("Παρουσιάστηκε πρόβλημα κατά τη διαγραφή ή την ενημέρωση της σειράς.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!imageFile) {
      alert("Επίλεξε πρώτα μια εικόνα");
      return;
    }

    const filePath = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${imageFile.name.split(".").pop()}`;

    const { data: uploadData, error: uploadError } =
      await supabase.storage
        .from("hero")
        .upload(filePath, imageFile, {
          contentType: imageFile.type,
          upsert: false,
        });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("hero")
      .getPublicUrl(uploadData.path)
      

    const imageUrl = urlData.publicUrl;

    const { data, error } = await supabase
      .from("hero_slides")
      .insert({
        title: form.title,
        subtitle: form.subtitle,
        subtitle2: form.subtitle2,
        description: form.description,
        image: imageUrl,
        button_text: form.button_text,
        button_link: form.button_link,
        position: Math.max(0, ...localSlides.map(slide => slide.position ?? 0)) + 1,
        text_color: form.text_color,
      })
      .select()
      .single();

    if (error) {
      console.error("Insert error:", error);
      return;
    }

    setLocalSlides((prev) =>
      [...prev, data].sort(
        (a, b) => a.position - b.position
      )
    );

    setForm(initialForm);
    setImageFile(null);
    setNewSlide(false);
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
 async function moveSlide(slide, move) {
  //για οταν παταω το κουμπι κατω πχ στην 1 να ξερουμε ποια ειναι η 2 για να γινει εναλλαγη
  const nextSlide = localSlides.find(
    item => item.position === slide.position + 1
  );
  //για οταν παταω το πανω
  const prevSlide= localSlides.find(
    item=>item.position===slide.position-1
  );
  setLoading(true);
  if(move>0){

   const { error } = await supabase
      .from("hero_slides")
      .update({ position: slide.position + 1 })
      .eq("id", slide.id);

    if (error) {
      console.error(error);
      return;
    }
    const{error:error2}=await supabase
      .from("hero_slides")
      .update({position:nextSlide.position-1})
      .eq("id",nextSlide.id);
    
    if(error2){
      console.error(error2);
      return;
    }  
  }
  else{

   const { error } = await supabase
      .from("hero_slides")
      .update({ position: slide.position - 1 })
      .eq("id", slide.id);

    if (error) {
      console.error(error);
      return;
    }
    const{error:error2}=await supabase
      .from("hero_slides")
      .update({position:prevSlide.position+1})
      .eq("id",prevSlide.id);
    
    if(error2){
      console.error(error2);
      return;
    }  
  }

 setLocalSlides((prev) => {
  const updated = [...prev];

  const currentIndex = updated.findIndex(
    item => item.id === slide.id
  );

  const newIndex = currentIndex + move;

  if (
    currentIndex === -1 ||
    newIndex < 0 ||
    newIndex >= updated.length
  ) {
    return prev;
  }

  [updated[currentIndex], updated[newIndex]] =
    [updated[newIndex], updated[currentIndex]];

  updated[currentIndex] = {
    ...updated[currentIndex],
    position: currentIndex + 1
  };

  updated[newIndex] = {
    ...updated[newIndex],
    position: newIndex + 1
  };

  return updated;
});
  setLoading(false);
}

  return (
    <div>
      <h2>Υπάρχοντα Hero Slides</h2>

      <section className="old-slides">
        {localSlides.length === 0 ? (
          <p>Δεν υπάρχουν Hero Slides.</p>
        ) : (
          localSlides.map((slide,index) => (
            <section
              className="hero"
              key={slide.id}
              style={{
                backgroundImage: `url("${slide.image}")`,
              }}
            >
              <div
                className="hero-content"
                style={{
                  "--hero-text-color":
                    slide.text_color ?? "black",
                }}
              >
                <span
                  className="hero-label"
                  style={{
                    color: "var(--hero-text-color)",
                  }}
                >
                  {slide.title}
                </span>

                <h1
                  style={{
                    color: "var(--hero-text-color)",
                  }}
                >
                  {slide.subtitle}
                  <br />
                  {slide.subtitle2}
                </h1>

                <p
                  style={{
                    color: "var(--hero-text-color)",
                  }}
                >
                  {slide.description}
                </p>

                <div className="hero-buttons">
                  <Link
                    href={slide.button_link}
                    className="hero-btn-primary"
                  >
                    {slide.button_text} →
                  </Link>
                </div>
              </div>

              <button
                type="button"
                className={`active-adjust-button ${
                  slide.is_active ? "active" : ""
                }`}
                onClick={() => activeAdjust(slide)}
              >
                {slide.is_active
                  ? "Απενεργοποίηση"
                  : "Ενεργοποίηση"}
              </button>

              <button
                type="button"
                className="delete-slide-button"
                onClick={() => deleteSlide(slide)}
              >
                Διαγραφή
              </button>

              <div className="hero-order-actions">
              <button
                type="button"
                onClick={() => moveSlide(slide,-1)}
                disabled={slide.position===1 || loading}
                aria-label="Μετακίνηση πάνω"
              >
                <ArrowUp size={18} />
              </button>

              <button
                type="button"
                onClick={() => moveSlide(slide,1)}
                disabled={slide.position===localSlides.length || loading}
                aria-label="Μετακίνηση κάτω"
              >
                <ArrowDown size={18} />
              </button>
            </div>
            </section>
          ))
        )}
      </section>

      <button
        type="button"
        className="open-new-slide"
        onClick={() => setNewSlide(!newSlide)}
      >
        {newSlide
          ? "Κλείσιμο φόρμας"
          : "Προσθήκη Hero Slide"}

        {newSlide ? <ArrowUp /> : <ArrowDown />}
      </button>

      {newSlide && (
        <form
          className="hero-form"
          onSubmit={handleSubmit}
        >
          <div className="hero-form-field">
            <label htmlFor="hero-title">
              Τίτλος
            </label>
            <input
              id="hero-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Νέα Συλλογή"
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-subtitle">
              Υπότιτλος
            </label>
            <input
              id="hero-subtitle"
              name="subtitle"
              value={form.subtitle}
              onChange={handleChange}
              placeholder="Στυλ που"
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-subtitle2">
              Δεύτερη γραμμή υπότιτλου
            </label>
            <input
              id="hero-subtitle2"
              name="subtitle2"
              value={form.subtitle2}
              onChange={handleChange}
              placeholder="ξεχωρίζει"
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-description">
              Περιγραφή
            </label>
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
            <label htmlFor="hero-image">
              Εικόνα Slide
            </label>
            <input
              id="hero-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) =>
                setImageFile(
                  e.target.files?.[0] ?? null
                )
              }
            />

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Προεπισκόπηση Hero Slide"
                className="hero-image-preview"
              />
            )}
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-button-text">
              Κείμενο κουμπιού
            </label>
            <input
              id="hero-button-text"
              name="button_text"
              value={form.button_text}
              onChange={handleChange}
              placeholder="Δες τη συλλογή"
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-button-link">
              Σύνδεσμος κουμπιού
            </label>
            <input
              type="text"
              id="hero-button-link"
              name="button_link"
              value={form.button_link}
              onChange={handleChange}
              placeholder="/products"
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-position">
              Σειρά εμφάνισης
            </label>
            <input
              id="hero-position"
              type="number"
              name="position"
              value={Math.max(0,...localSlides.map((slide)=>slide.position??0))+1}
              readOnly
            />
          </div>

          <div className="hero-form-field">
            <label htmlFor="hero-text-color">
              Χρώμα κειμένου
            </label>
            <select
              id="hero-text-color"
              name="text_color"
              value={form.text_color}
              onChange={handleChange}
            >
              <option value="black">
                Μαύρο
              </option>
              <option value="white">
                Λευκό
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="hero-form-submit"
          >
            Προσθήκη Slide
          </button>
        </form>
      )}
    </div>
  );
}
