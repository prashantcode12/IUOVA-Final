import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { SupabaseRFQ, SupabaseVendor, SupabaseOrder } from "./useVendor";

export const useAdmin = () => {
  const [allVendors, setAllVendors] = useState<SupabaseVendor[]>([]);
  const [allRFQs, setAllRFQs] = useState<SupabaseRFQ[]>([]);
  const [allOrders, setAllOrders] = useState<SupabaseOrder[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Vendors
      const { data: vendorsData } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false });
      
      // 2. Fetch RFQs
      const { data: rfqData } = await supabase
        .from('rfq')
        .select('*')
        .order('created_at', { ascending: false });

      // 3. Fetch Orders
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*, vendor:vendor_id(*), rfq:rfq_id(*)')
        .order('created_at', { ascending: false });

      // 4. Fetch Clients (Users with role='client')
      const { data: clientsData } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'client');

      // 5. Fetch Client Names for RFQs (Manual join workaround)
      const clientIds = [...new Set((rfqData || []).map(r => r.user_id))];
      const { data: usersData } = await supabase
        .from('users')
        .select('id, full_name')
        .in('id', clientIds);

      const clientMap = (usersData || []).reduce((acc: any, u) => {
        acc[u.id] = u.full_name;
        return acc;
      }, {});

      if (vendorsData) setAllVendors(vendorsData);
      if (rfqData) setAllRFQs(rfqData.map(r => ({ ...r, client_name: clientMap[r.user_id] || "Unknown Client" })));
      if (ordersData) setAllOrders(ordersData);
      if (clientsData) setClients(clientsData);

    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyVendor = async (vendorId: string, verified: boolean) => {
    const { error } = await supabase
      .from('vendors')
      .update({ verified })
      .eq('id', vendorId);
    
    if (!error) await fetchAdminData();
    return { error };
  };

  const matchVendorToRFQ = async (rfqId: string) => {
    const { error } = await supabase
      .from('rfq')
      .update({ status: 'matched' })
      .eq('id', rfqId);
    
    if (!error) await fetchAdminData();
    return { error };
  };

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  return {
    allVendors,
    allRFQs,
    allOrders,
    clients,
    loading,
    verifyVendor,
    matchVendorToRFQ,
    refresh: fetchAdminData
  };
};
