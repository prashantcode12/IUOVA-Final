import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { SupabaseRFQ, SupabaseOrder, SupabaseVendor } from "./useVendor";

export interface ClientStats {
  activeRequests: number;
  verifiedVendors: number;
  shortlisted: number;
  projectsPlaced: number;
}

export const useClient = () => {
  const [clientRFQs, setClientRFQs] = useState<SupabaseRFQ[]>([]);
  const [clientOrders, setClientOrders] = useState<SupabaseOrder[]>([]);
  const [featuredVendors, setFeaturedVendors] = useState<SupabaseVendor[]>([]);
  const [allVendors, setAllVendors] = useState<SupabaseVendor[]>([]);
  const [stats, setStats] = useState<ClientStats>({
    activeRequests: 0,
    verifiedVendors: 0,
    shortlisted: 0,
    projectsPlaced: 0,
  });
  const [loading, setLoading] = useState(true);
  // The DB user UUID (from users table, NOT auth.users.id)
  const [dbUserId, setDbUserId] = useState<string | null>(null);

  const fetchClientData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.email) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // 1. Look up user by email to get the DB UUID (users.id ≠ auth.users.id)
    const { data: dbUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', session.user.email)
      .maybeSingle();

    const userId = dbUser?.id ?? null;
    setDbUserId(userId);

    if (!userId) {
      setLoading(false);
      return;
    }

    // 2. Fetch Client RFQs using the DB user ID
    const { data: rfqs } = await supabase
      .from('rfq')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    setClientRFQs(rfqs || []);

    // 3. Fetch Orders linked to client's RFQs
    const rfqIds = rfqs?.map(r => r.id) || [];
    let orders: any[] = [];
    if (rfqIds.length > 0) {
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*, rfq:rfq_id ( title, quantity, material, user_id, category, created_at ), vendor:vendor_id ( * )')
        .in('rfq_id', rfqIds);
      orders = ordersData || [];
      setClientOrders(orders);
    } else {
      setClientOrders([]);
    }

    // 4. Featured Vendors (elite=true)
    const { data: featured } = await supabase
      .from('vendors')
      .select('*')
      .eq('elite', true)
      .limit(3);
    setFeaturedVendors(featured || []);

    // 5. All Verified Vendors
    const { data: vendors } = await supabase
      .from('vendors')
      .select('*')
      .eq('verified', true);
    setAllVendors(vendors || []);

    // 6. Stats
    const { count: vendorCount } = await supabase
      .from('vendors')
      .select('*', { count: 'exact', head: true })
      .eq('verified', true);

    const { count: shortlistCount } = await supabase
      .from('shortlists')
      .select('*', { count: 'exact', head: true })
      .eq('client_id', userId);

    setStats({
      activeRequests: rfqs?.filter(r => r.status === 'pending' || r.status === 'matched').length || 0,
      verifiedVendors: vendorCount || 0,
      shortlisted: shortlistCount || 0,
      projectsPlaced: orders.filter(o => o.status === 'completed').length || 0,
    });

    setLoading(false);
  }, []);

  const awardOrder = useCallback(async (orderId: string, rfqId: string) => {
    try {
      // 1. Update Order status
      const { error: orderError } = await supabase
        .from('orders')
        .update({ status: 'awarded', stage: 'Pending' })
        .eq('id', orderId);

      if (orderError) throw orderError;

      // 2. Update RFQ status
      const { error: rfqError } = await supabase
        .from('rfq')
        .update({ status: 'matched' })
        .eq('id', rfqId);

      if (rfqError) throw rfqError;

      await fetchClientData();
    } catch (error) {
      console.error("Error awarding order:", error);
      throw error;
    }
  }, [fetchClientData]);

  useEffect(() => {
    fetchClientData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchClientData();
    });

    return () => subscription.unsubscribe();
  }, [fetchClientData]);

  return {
    clientRFQs,
    clientOrders,
    featuredVendors,
    allVendors,
    stats,
    loading,
    dbUserId,
    awardOrder,
    refresh: fetchClientData,
  };
};
