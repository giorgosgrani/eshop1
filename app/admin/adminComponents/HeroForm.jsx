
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

  useEffect(() => {
    setLocalSlides(slides);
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

    const { error } = await supabase
      .from("hero_slides")
      .delete()
      .eq("id", slide.id);

    if (error) {
      console.error(error);
      return;
    }

    setLocalSlides((prev) =>
      prev.filter((item) => item.id !== slide.id)
    );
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
      .getPublicUrl(uploadData.path);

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
        position: Number(form.position),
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
  const nextSlide = localSlides.find(
    item => item.position === slide.position + 1
  );

  if(move===1){

   const { error } = await supabase
      .from("hero_slides")
      .update({ position: index + 1 })
      .eq("id", slide.id);

    if (error) {
      console.error(error);
      return;
    }
  }

  setLocalSlides((prev) => {
    const updated = [...prev];

    const currentIndex = updated.findIndex(
      (item) => item.id === slide.id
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

    return updated;
  });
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
                disabled={slide.position===1}
                aria-label="Μετακίνηση πάνω"
              >
                <ArrowUp size={18} />
              </button>

              <button
                type="button"
                onClick={() => moveSlide(slide,1)}
                disabled={slide.position===localSlides.length-1}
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
              min="1"
              value={form.position}
              onChange={handleChange}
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
