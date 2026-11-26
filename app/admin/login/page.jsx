
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");


  function noAdmin(router){
    setTimeout(()=>{router.replace("/");},2000);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      // 1. Σύνδεση με Supabase Auth
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // 2. Έλεγχος δικαιωμάτων admin
      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError) throw adminError;

      if (!admin) {
        //await supabase.auth.signOut();
        setMessage("Δεν έχεις δικαιώματα διαχειριστή.");
        noAdmin(router);
        return;
      }
      // 3. Μεταφορά στο Dashboard
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setMessage("Η σύνδεση απέτυχε. Έλεγξε τα στοιχεία σου.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-form" onSubmit={handleSubmit}>
        <h1>Eshop1 Admin</h1>
        <p>Σύνδεση διαχειριστή</p>

        <label htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <label htmlFor="admin-password">Κωδικός πρόσβασης</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        {message && <p role="alert">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Σύνδεση..." : "Σύνδεση"}
        </button>
      </form>
    </main>
  );
}
