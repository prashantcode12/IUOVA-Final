import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export interface SupabaseVendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  location?: string;
  verified?: boolean;
  elite?: boolean;
  description?: string;
  machinery?: string;
  qc_equipment?: string;
  certifications?: any[];
  photos?: string[];
  experience_years?: number;
  employee_count?: number;
  moq?: number;
  tags?: string[];
  created_at: string;
}

export interface SupabaseRFQ {
  id: string;
  title: string;
  description: string;
  category: string;
  material: string;
  quantity: string;
  timeline: string;
  status: string;
  user_id: string;   // This is users.id (the DB UUID, not auth UUID)
  attachment_url?: string;
  client_name?: string;
  created_at: string;
}

export interface SupabaseRFQWithOrder extends SupabaseRFQ {
  vendorOrder?: SupabaseOrder;
}

export interface SupabaseOrder {
  id: string;
  vendor_id: string;
  rfq_id: string;
  status: string;
  amount: number;
  progress?: number;
  stage?: string;
  due_date?: string;
  created_at: string;
  rfq?: {
    title: string;
    quantity: string;
    material: string;
    user_id?: string;
  };
}

export const useVendor = () => {
  const [vendorProfile, setVendorProfile] = useState<SupabaseVendor | null>(null);
  const [rfqs, setRfqs] = useState<SupabaseRFQWithOrder[]>([]);
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendor = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.email) {
        setVendorProfile(null);
        setLoading(false);
        return;
      }

      // Look up user by EMAIL (because users.id is NOT auth.users.id)
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('email', session.user.email)
        .maybeSingle();

      if (!userData || userData.role !== 'vendor') {
        setVendorProfile(null);
        setLoading(false);
        return;
      }

      // Look up vendor by EMAIL
      const { data: vendorData } = await supabase
        .from('vendors')
        .select('*')
        .eq('email', session.user.email)
        .maybeSingle();

      setVendorProfile(vendorData ?? null);
      setLoading(false);
    };

    fetchVendor();
  }, []);

  const fetchVendorData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.email) return;

    setLoading(true);
    
    // 1. Get Profile
    const { data: vendorData } = await supabase
      .from('vendors')
      .select('*')
      .eq('email', session.user.email)
      .maybeSingle();

    if (!vendorData) {
      setLoading(false);
      return;
    }
    setVendorProfile(vendorData);

    // 2. Get Orders
    const { data: ordersData } = await supabase
      .from('orders')
      .select('*, rfq:rfq_id ( title, quantity, material, user_id, category )')
      .eq('vendor_id', vendorData.id);
    setOrders(ordersData || []);

    // 3. Get RFQs matching category
    if (vendorData.category) {
      const { data: rfqsData } = await supabase
        .from('rfq')
        .select('*')
        .eq('category', vendorData.category)
        .order('created_at', { ascending: false });

      // Client Names Join
      const userIds = [...new Set((rfqsData || []).map((r: any) => r.user_id).filter(Boolean))];
      let clientsMap: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: users } = await supabase.from('users').select('id, full_name').in('id', userIds);
        if (users) users.forEach(u => clientsMap[u.id] = u.full_name);
      }

      const mappedRFQs = (rfqsData || []).map((r: any) => ({
        ...r,
        client_name: clientsMap[r.user_id] || 'Client',
        vendorOrder: ordersData?.find(o => o.rfq_id === r.id),
      }));
      setRfqs(mappedRFQs);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVendorData();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchVendorData();
    });
    return () => subscription.unsubscribe();
  }, [fetchVendorData]);

  const fetchVendorRFQs = useCallback(async (): Promise<SupabaseRFQWithOrder[]> => {
    if (!vendorProfile?.category) return [];

    const { data: rfqs } = await supabase
      .from('rfq')
      .select('*')
      .eq('category', vendorProfile.category)
      .order('created_at', { ascending: false });

    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('vendor_id', vendorProfile.id);

    // Also fetch the names of the clients who posted these RFQs
    const userIds = [...new Set((rfqs || []).map((r: any) => r.user_id).filter(Boolean))];
    let clientsMap: Record<string, string> = {};
    if (userIds.length > 0) {
      const { data: users } = await supabase.from('users').select('id, full_name').in('id', userIds);
      if (users) {
        users.forEach(u => clientsMap[u.id] = u.full_name);
      }
    }

    return (rfqs || []).map((r: any) => {
      const order = orders?.find(o => o.rfq_id === r.id);
      return {
        ...r,
        client_name: clientsMap[r.user_id] || 'Client',
        vendorOrder: order,
      };
    });
  }, [vendorProfile]);

  const acceptRFQ = useCallback(async (rfq_id: string, amount: number) => {
    if (!vendorProfile) throw new Error("Not logged in");

    const { data: existing } = await supabase
      .from('orders')
      .select('id')
      .eq('vendor_id', vendorProfile.id)
      .eq('rfq_id', rfq_id)
      .maybeSingle();

    if (existing) {
      const { data, error } = await supabase
        .from('orders')
        .update({ amount, status: 'pending' })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('orders')
        .insert({ vendor_id: vendorProfile.id, rfq_id, status: 'pending', amount })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  }, [vendorProfile]);

  const passRFQ = useCallback(async (rfq_id: string) => {
    if (!vendorProfile) throw new Error("Not logged in");

    const { data, error } = await supabase
      .from('orders')
      .insert({ vendor_id: vendorProfile.id, rfq_id, status: 'passed', amount: 0 })
      .select()
      .single();
    if (error) throw error;
    return data;
  }, [vendorProfile]);

  const fetchActiveOrders = useCallback(async (): Promise<SupabaseOrder[]> => {
    if (!vendorProfile) return [];

    const { data, error } = await supabase
      .from('orders')
      .select('*, rfq:rfq_id ( title, quantity, material, user_id )')
      .eq('vendor_id', vendorProfile.id);

    if (error) return [];
    return data || [];
  }, [vendorProfile]);

  const updateOrderProgress = useCallback(async (orderId: string, progress: number, stage?: string) => {
    if (!vendorProfile) throw new Error("Not logged in");

    const { data, error } = await supabase
      .from('orders')
      .update({ progress, stage })
      .eq('id', orderId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }, [vendorProfile]);

  const updateVendorProfile = useCallback(async (updates: Partial<SupabaseVendor>) => {
    if (!vendorProfile) throw new Error("Not logged in");

    const { data, error } = await supabase
      .from('vendors')
      .update(updates)
      .eq('id', vendorProfile.id)
      .select()
      .single();
    if (error) throw error;
    setVendorProfile(data);
    return data;
  }, [vendorProfile]);

  return {
    vendorProfile,
    loading,
    updateVendorProfile,
    acceptRFQ,
    passRFQ,
    updateOrderProgress,
    rfqs,
    orders,
    // Aliases for compatibility
    fetchVendorRFQs: useCallback(async () => rfqs, [rfqs]),
    fetchActiveOrders: useCallback(async () => orders, [orders]),
    refresh: fetchVendorData,
  };
};
