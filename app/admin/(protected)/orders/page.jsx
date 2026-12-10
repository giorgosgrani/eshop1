"use client"
import { createClient } from "@/lib/supabase/client";
import { SupabaseClient } from "@supabase/supabase-js";
import { ChevronDown } from "lucide-react";
import { useState,useEffect } from "react";

export default function Orders() {
  const [orders,setOrders]=useState([]);
  const supabase = createClient();
  const [loadingComplete,setLoadingComplete]=useState(false);
  const [show,setShow]=useState("all");

  useEffect(()=>{
    async function loadOrders(){
      const {data,error}= await supabase
        .from("orders")
        .select(`
          *,
          order_items(
            *,
            products(name, image),
            product_variants(size)
          )
        `)
        .order("id");

      if(error){
        console.error(error);
        return;
      }

      setOrders(data);
      console.log(data);  
    }

    loadOrders();
  },[]);

  async function completeOrder(order){
    setLoadingComplete(true);
    try{
      const {data,error}= await supabase
      .from("orders")
      .update({status:"completed"})
      .eq("id",order.id)
      .select()
      .single();

      if(error){
       throw error;
      }

      setOrders((prev)=>
        prev.map((item)=>
          item.id === order.id?
          {...item,status:"completed"}:
          item
        )
      );
      setLoadingComplete(false);
    }
    catch(error){
      console.error(error);
    }
    finally{
      setLoadingComplete(false);
    }
  }

  const toShow = orders.filter((order)=>{
    if(show==="pending" || show==="completed"){
      return order.status === show;
    }
    else{
      return true;
    }
  }
  );
  return (
    <main className="orders-page">
      <div className="orders-header">
        <div className={`orders-stat ${show === "all" ? "active" : ""}`}
          onClick={()=>setShow("all")}
        >
          <h5>Σύνολο</h5>
          <strong>{orders.length}</strong>
        </div>

        <div className={`orders-stat ${show === "pending" ? "active" : ""}`}
          onClick={()=>setShow("pending")}
        >
          <h5>Εκκρεμείς</h5>
          <strong>{orders.filter((order)=>order.status==="pending").length}</strong>
        </div>

        <div className={`orders-stat ${show === "completed" ? "active" : ""}`}
          onClick={()=>setShow("completed")}
        >
          <h5>Ολοκληρωμένες</h5>
          <strong>{orders.filter((order)=>order.status!=="pending").length}</strong>
        </div>
      </div>

      <div className="orders-list">
        {toShow.map((order)=>(
          <details className="summary-flex" key={order.id}>
            <summary>
              <div className="order-info">
                <div className="order-title">
                  <strong>Παραγγελία #{order.id}</strong>
                  <span className="order-status">
                    {order.status==="pending"?"Εκκρεμής":"Ολοκληρωμένη"}
                  </span>
                </div>

                <p>Πελάτης: {order.customer_name}</p>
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
                  {
                    new Date(order.created_at).toLocaleString("el-GR", {
                      timeZone: "Europe/Athens",
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false
                    })
                  }
                </p>

                <p>
                  <span>Μέθοδος πληρωμής:</span>
                  {order.payment_status==="unpaid"?"Αντικαταβολή":"Πληρωμένη"}
                </p>

                <p>
                  <span>Αξία προϊόντων:</span>
                  {order.subtotal} €
                </p>

                <p>
                  <span>Μεταφορικά:</span>
                  {order.shipping_amount} €
                </p>

                <p>
                  <span>Έκπτωση:</span>
                  {order.discount_amount} €
                </p>
              </section>

              <section className="order-section">
                <h3>Αποστολή</h3>

                <div>
                  <span>Διεύθυνση:</span>

                  <p>Πόλη: {order.shipping_address.city}</p>
                  <p>Οδός: {order.shipping_address.street}</p>
                  <p>Τ.Κ.: {order.shipping_address.postal_code}</p>

                </div>

                <p>
                  <span>Τηλέφωνο:</span>
                  {order.customer_phone}
                </p>
              </section>

              <section className="order-products">
                <h3>Προϊόντα παραγγελίας</h3>

                {(order.order_items ?? []).map((item)=>(
                  <div className="order-product" key={item.id}>
                    <div className="details-image">
                    

                      <img
                        src={item.products?.image}
                        alt={item.products?.name}
                        style={{ width: "100px" }}
                      /> 

                      <div>
                        <strong>{item.products?.name}</strong>
                        <p>Μέγεθος: {item.product_variants?.size}</p>
                        <p>Ποσότητα: {item.quantity}</p>                       
                      </div>

                    </div>
                    
                    <strong>{item.line_total} €</strong>
                  </div>
                ))}
              </section>

              <div className="order-total">
                <span>Συνολικό ποσό</span>
                <strong>{order.total} €</strong>
              </div>

              <div className="order-actions">
                <button type="button" disabled={loadingComplete || order.status==="completed"}
                  onClick={()=>completeOrder(order)}
                >
                  {order.status==="completed"?"Ολοκληρωμένη":"Ολοκλήρωση παραγγελίας"}
                  
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
    </main>
  );
}