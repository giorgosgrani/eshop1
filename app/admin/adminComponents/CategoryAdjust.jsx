"use client";

import { useState, useEffect, Fragment } from "react";
import { createClient } from "../../../lib/supabase/client";

export default function CategoryAdjust() {
  const supabase = createClient();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [openSub, setOpenSub] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    parent_id: "",
  });

  useEffect(() => {
    async function loadCat() {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .is("parent_id", null);

      if (error) {
        console.error(error);
        return;
      }

      const { data: data2, error: error2 } = await supabase
        .from("categories")
        .select("*")
        .not("parent_id", "is", null);

      if (error2) {
        console.error(error2);
        return;
      }

      setCategories(data);
      setSubCategories(data2);
    }

    loadCat();
  }, []);

  function toggleSub(categoryId) {
    setOpenSub((prev) =>
      prev === categoryId ? null : categoryId
    );
  }
  async function createCategory(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.slug.trim()) {
      alert("Συμπλήρωσε όνομα και URL path");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = null;

      if (imageFile) {
        const filePath = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${imageFile.name.split(".").pop()}`;

        const { data: uploadData, error: uploadError } =
          await supabase.storage
            .from("category images")
            .upload(filePath, imageFile, {
              contentType: imageFile.type,
              upsert: false,
            });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("category images")
          .getPublicUrl(uploadData.path);

        imageUrl = urlData.publicUrl;
      }
      const parentId = form.parent_id
        ? Number(form.parent_id)
        : null;

      const relevantCategories = parentId
        ? subCategories.filter(sub => sub.parent_id === parentId)
        : categories;

      const base = parentId ? parentId * 10 : 0;

      const maxSort = Math.max(
        base,
        ...relevantCategories
          .map(item => item.sort_order ?? 0)
          .filter(order => !parentId || (order > base && order < base + 10))
      );
      
      
      const { data, error } = await supabase
        .from("categories")
        .insert({
          name: form.name.trim(),
          slug: form.slug.trim(),
          parent_id: form.parent_id
            ? Number(form.parent_id)
            : null,
          sort_order:maxSort + 1,
        })
        .select()
        .single();

      if (error) throw error;

      if (data.parent_id === null) {
        setCategories(prev => [...prev, data]);
      } else {
        setSubCategories(prev => [...prev, data]);
        setOpenSub(data.parent_id);
      }

      setForm({
        name: "",
        slug: "",
        parent_id: "",
      });

      setImageFile(null);
      setShowForm(false);

    } catch (error) {
      console.error(error);
      alert("Αποτυχία δημιουργίας κατηγορίας");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(category) {
    const confirmDelete = window.confirm(
      "Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτή την κατηγορία;"
    );

    if (!confirmDelete) return;

    if (!category.parent_id) {
      const subs = subCategories.filter(
        sub => sub.parent_id === category.id
      );

      const ids = [...subs.map(sub => sub.id), category.id];

      const { error } = await supabase
        .from("categories")
        .delete()
        .in("id", ids);

      if (error) {
        console.error(error);
        return;
      }

      setCategories(prev =>
        prev.filter(item => item.id !== category.id)
      );

      setSubCategories(prev =>
        prev.filter(item => !ids.includes(item.id))
      );
    }
    else{
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id",category.id);

      if (error) {
        console.error(error);
        return;
      }
      setSubCategories(prev =>
        prev.filter(item => item.id!==category.id)
      );
    }
  }

  return (
    <div className="category-page-container">
    <div className="category-admin-container">
      {categories.map((category) => (
        <Fragment key={category.id}>
          <div
            className="category-card-admin"
            onClick={() => toggleSub(category.id)}
          >
            <span>Όνομα: {category.name}</span>

            <span>Url path: {category.slug}</span>

            <img
              src={category.image_url}
              alt={category.name}
            />
            <button 
              className="delete-category-button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCategory(category);
                }}
            >Διαγραφή
            </button>
          </div>

          {openSub === category.id && (
            <div className="subcategories-admin">
              {subCategories
                .filter(
                  (sub) => sub.parent_id === category.id
                )
                .map((sub) => (
                  <div
                    className="subcategory-card-admin"
                    key={sub.id}
                  >
                    <span>Όνομα: {sub.name}</span>

                    <span>Url path: {sub.slug}</span>

                    <img
                      src={sub.image_url}
                      alt={sub.name}
                    />
                     <button 
                      className="delete-category-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCategory(sub);
                        }}
                    >Διαγραφή
                    </button>
                  </div>
                ))}
            </div>
          )}
        </Fragment>
      ))}
    </div>
    {/*εναρξη φορμας*/}
    <div className="category-create-section">

      <button
        type="button"
        className="category-create-toggle"
        onClick={() => setShowForm(prev => !prev)}
      >
        {showForm ? "Κλείσιμο φόρμας" : "+ Νέα κατηγορία"}
      </button>

      {showForm && (
        <form
          className="category-create-form"
          onSubmit={createCategory}
        >
          <h3>Δημιουργία κατηγορίας</h3>

          <div className="category-form-field">
            <label htmlFor="category-name">
              Όνομα
            </label>

            <input
              id="category-name"
              type="text"
              placeholder="π.χ. Φορέματα"
              value={form.name}
              onChange={(e) =>
                setForm(prev => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              required
            />
          </div>

          <div className="category-form-field">
            <label htmlFor="category-slug">
              URL Path (slug)
            </label>

            <input
              id="category-slug"
              type="text"
              placeholder="π.χ. dresses"
              value={form.slug}
              onChange={(e) =>
                setForm(prev => ({
                  ...prev,
                  slug: e.target.value,
                }))
              }
              required
            />
          </div>

          <div className="category-form-field">
            <label htmlFor="category-parent">
              Γονική κατηγορία
            </label>

            <select
              id="category-parent"
              value={form.parent_id}
              onChange={(e) =>
                setForm(prev => ({
                  ...prev,
                  parent_id: e.target.value,
                }))
              }
            >
              <option value="">
                Καμία — Κύρια κατηγορία
              </option>

              {categories.map(category => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="category-form-field">
            <label htmlFor="category-image">
              Εικόνα κατηγορίας
            </label>

            <input
              id="category-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) =>
                setImageFile(e.target.files?.[0] ?? null)
              }
            />

            {imageFile && (
              <img
                className="category-form-preview"
                src={URL.createObjectURL(imageFile)}
                alt="Προεπισκόπηση"
              />
            )}
          </div>

          <button
            type="submit"
            className="category-create-submit"
            disabled={saving}
          >
            {saving ? "Αποθήκευση..." : "Δημιουργία κατηγορίας"}
          </button>
        </form>
      )}
    </div>

    </div>
    
  );
}