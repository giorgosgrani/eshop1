
import { ChevronDown } from "lucide-react";

export default function Orders() {
  return (
    <main className="orders-page">
      <div className="orders-header">
        <div className="orders-stat">
          <h5>Σύνολο</h5>
          <strong>128</strong>
        </div>

        <div className="orders-stat">
          <h5>Εκκρεμείς</h5>
          <strong>12</strong>
        </div>

        <div className="orders-stat">
          <h5>Ολοκληρωμένες</h5>
          <strong>116</strong>
        </div>
      </div>

      <div className="orders-list">
        <details className="summary-flex">
          <summary>
            <div className="order-info">
              <div className="order-title">
                <strong>Παραγγελία #1042</strong>
                <span className="order-status">
                  Εκκρεμής
                </span>
              </div>

              <p>Πελάτης: Γιώργος</p>
            </div>

            <ChevronDown
              className="extras-chevron"
              size={20}
            />
          </summary>

          <div className="details">
            <section className="order-section">
              <h3>Παραγγελία</h3>

              <p>
                <span>Ημερομηνία:</span>
                08/12/2026
              </p>

              <p>
                <span>Μέθοδος πληρωμής:</span>
                Αντικαταβολή
              </p>

              <p>
                <span>Αξία προϊόντων:</span>
                81,50 €
              </p>

              <p>
                <span>Μεταφορικά:</span>
                3,50 €
              </p>

              <p>
                <span>Έκπτωση:</span>
                0%
              </p>
            </section>

            <section className="order-section">
              <h3>Αποστολή</h3>

              <p>
                <span>Διεύθυνση:</span>
                Αθήνα 100
              </p>

              <p>
                <span>Τηλέφωνο:</span>
                6900000000
              </p>
            </section>

            <section className="order-products">
              <h3>Προϊόντα παραγγελίας</h3>

              <div className="order-product">
                <div>
                  <strong>Προϊόν #1</strong>
                  <p>Ποσότητα: 1</p>
                </div>

                <strong>81,50 €</strong>
              </div>
            </section>

            <div className="order-total">
              <span>Συνολικό ποσό</span>
              <strong>85,00 €</strong>
            </div>

            <div className="order-actions">
              <button type="button" disabled>
                Ολοκλήρωση παραγγελίας
              </button>
            </div>
          </div>
        </details>
      </div>
    </main>
  );
}
