
import Aside from "../adminComponents/Aside";
import { createClient } from "../../../lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }) {
  const supabase = await createClient();

  // 1. Έλεγχος σύνδεσης
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  // 2. Έλεγχος δικαιωμάτων admin
  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    throw new Error("Αποτυχία ελέγχου δικαιωμάτων admin");
  }

  if (!admin) {
    redirect("/?adminAccess=denied");
  }

  // 3. Εμφάνιση Admin Panel
  return (
    <div className="admin-layout">
      <Aside user={user} />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
