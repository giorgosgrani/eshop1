
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";
import { ArrowUp, ArrowDown } from "lucide-react";

export default function PromoAdjust({ promos = [] }) {
  const initialForm = {
    title: "",
    description: "",
    image:"",
    button_text: "",
    button_link: "",
    position: 1,
    is_active:true,
  };

  const [form, setForm] = useState(initialForm);
  const supabase = createClient();

  
  const [localPromos, setLocalPromos] = useState(promos);
  const [newSlide, setNewSlide] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading,setLoading]=useState(false);

  useEffect(() => {
    setLocalPromos(promos);
    console.log(promos);
  }, [promos]);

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

  async function deletePromo(promo) {
    const confirmDelete = window.confirm(
      "Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτό το promo;"
    );

    if (!confirmDelete) return;

    setLoading(true);

    try {
      // 1. Διαγραφή του promo από το Supabase
      const { error } = await supabase
        .from("promo_banners")
        .delete()
        .eq("id", promo.id);

      if (error) {
        console.error("ΑΠΟΤΥΧΙΑ DELETE:", error);
        throw error;
      }

      // 2. Βρίσκουμε τα promos που βρίσκονται μετά από αυτό
      const promosToUpdate = localPromos
        .filter(item => item.position > promo.position)
        .sort((a, b) => a.position - b.position);

      // 3. Μειώνουμε το position τους κατά 1 στο Supabase
      for (const item of promosToUpdate) {
        const { error: updateError } = await supabase
          .from("promo_banners")
          .update({ position: item.position - 1 })
          .eq("id", item.id);

        if (updateError) {
          console.error("ΑΠΟΤΥΧΙΑ UPDATE:", updateError);
          throw updateError;
        }
      }

      // 4. Ενημερώνουμε το React state
      setLocalPromos(prev =>
        prev
          .filter(item => item.id !== promo.id)
          .map(item => ({
            ...item,
            position:
              item.position > promo.position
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
        .from("promo")
        .upload(filePath, imageFile, {
          contentType: imageFile.type,
          upsert: false,
        });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("promo")
      .getPublicUrl(uploadData.path)
      

    const imageUrl = urlData.publicUrl;

    const { data, error } = await supabase
      .from("promo_banners")
      .insert({
        title: form.title,
        description: form.description,
        image: imageUrl,
        button_text: form.button_text,
        button_link: form.button_link,
        position: Math.max(0, ...localPromos.map(promo => promo.position ?? 0)) + 1,
      })
      .select()
      .single();

    if (error) {
      console.error("Insert error:", error);
      return;
    }

    setLocalPromos((prev) =>
      [...prev, data].sort(
        (a, b) => a.position - b.position
      )
    );

    setForm(initialForm);
    setImageFile(null);
    setNewSlide(false);
  }

  async function activeAdjust(promo) {
  const { data, error } = await supabase
    .from("promo_banners")
    .update({ is_active: !promo.is_active })
    .eq("id", promo.id)
    .select("id, is_active")
    .single();

  console.log("UPDATE result:", data);
  console.log("UPDATE error:", error);

  if (error) {
    console.error("Αποτυχία αλλαγής κατάστασης:", error);
    return;
  }

  setLocalPromos((prev) =>
    prev.map((item) =>
      item.id === data.id
        ? { ...item, is_active: data.is_active }
        : item
    )
  );
}
  async function moveSlide(promo, move) {
  const nextPromo = localPromos.find(
    item => item.position === promo.position + 1
  );

  const prevPromo = localPromos.find(
    item => item.position === promo.position - 1
  );

  // Ελέγχουμε αν υπάρχει το promo με το οποίο θα γίνει η ανταλλαγή
  if (move > 0 && !nextPromo) return;
  if (move < 0 && !prevPromo) return;
  if (move !== 1 && move !== -1) return;

  setLoading(true);

  try {
    if (move > 0) {
      const { error } = await supabase
        .from("promo_banners")
        .update({ position: promo.position + 1 })
        .eq("id", promo.id);

      if (error) throw error;

      const { error: error2 } = await supabase
        .from("promo_banners")
        .update({ position: nextPromo.position - 1 })
        .eq("id", nextPromo.id);

      if (error2) throw error2;

    } else {
      const { error } = await supabase
        .from("promo_banners")
        .update({ position: promo.position - 1 })
        .eq("id", promo.id);

      if (error) throw error;

      const { error: error2 } = await supabase
        .from("promo_banners")
        .update({ position: prevPromo.position + 1 })
        .eq("id", prevPromo.id);

      if (error2) throw error2;
    }

    setLocalPromos((prev) => {
      const updated = [...prev];

      const currentIndex = updated.findIndex(
        item => item.id === promo.id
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

  } catch (error) {
    console.error("Σφάλμα αλλαγής σειράς:", error);
    alert("Παρουσιάστηκε πρόβλημα κατά την αλλαγή σειράς.");

  } finally {
    setLoading(false);
  }
}

  return (
    <div>
      <h2>Υπάρχοντα Promo Banners</h2>

      <section className="old-slides">
        {localPromos.length === 0 ? (
          <p>Δεν υπάρχουν Promo Banners.</p>
        ) : (
          localPromos.map((promo,index) => (
            <section className="promotional-banner" key={promo.id}>
              <div className="promo-content">
                <h2>{promo.title}</h2>
                <p>{promo.description}</p>

                <Link href={promo.button_link}>
                  {promo.button_text}
                </Link>
              </div>

              <div
                className="promo-image"
                style={{
                  backgroundImage: `url("${promo.image}")`,
                }}
              />
              <button
                type="button"
                className={`active-adjust-button ${
                  promo.is_active ? "active" : ""
                }`}
                onClick={() => activeAdjust(promo)}
              >
                {promo.is_active
                  ? "Απενεργοποίηση"
                  : "Ενεργοποίηση"}
              </button>

              <button
                type="button"
                className="delete-slide-button"
                onClick={() => deletePromo(promo)}
              >
                Διαγραφή
              </button>

              <div className="hero-order-actions">
              <button
                type="button"
                onClick={() => moveSlide(promo,-1)}
                disabled={promo.position===1 || loading}
                aria-label="Μετακίνηση πάνω"
              >
                <ArrowUp size={18} />
              </button>

              <button
                type="button"
                onClick={() => moveSlide(promo,1)}
                disabled={promo.position===localPromos.length || loading}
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
          : "Προσθήκη Promo Banner"}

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
              value={Math.max(0,...localPromos.map((promo)=>promo.position??0))+1}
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
