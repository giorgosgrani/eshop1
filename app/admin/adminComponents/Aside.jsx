import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  UsersRound,
  Images,
  Paintbrush,
  Settings,
} from "lucide-react";

export default function Aside({user}) {
  return (
    <aside className="admin-aside">
      <h2>Eshop1</h2>

      <nav className="admin-nav">
        <Link href="/admin">
          <LayoutDashboard size={20} />
          Πίνακας ελέγχου
        </Link>

        <Link href="/admin/products">
          <Package size={20} />
          Προϊόντα
        </Link>

        <Link href="/admin/categories">
          <Tags size={20} />
          Κατηγορίες
        </Link>

        <Link href="/admin/orders">
          <ClipboardList size={20} />
          Παραγγελίες
        </Link>

        <Link href="/admin/customers">
          <UsersRound size={20} />
          Πελάτες
        </Link>

        <Link href="/admin/homepage">
          <Paintbrush size={20} />
          Διαχείριση αρχικής
        </Link>

        <Link href="/admin/settings">
          <Settings size={20} />
          Ρυθμίσεις
        </Link>
      </nav>
    </aside>
  );
}