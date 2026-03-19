import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useVendor } from "@/hooks/useVendor";
import { useClient } from "@/hooks/useClient";
import { supabase } from "@/lib/supabaseClient";
import { Send } from "lucide-react";

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  order_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
}

const formatTime = (isoString: string) => {
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const Messages = () => {
  const { mode } = useApp();
  const { vendorProfile, fetchActiveOrders: fetchVendorOrders } = useVendor();
  const { clientOrders, dbUserId } = useClient();

  const [orders, setOrders] = useState<any[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Load correct orders depending on mode
  useEffect(() => {
    const loadChats = async () => {
      if (mode === 'vendor') {
        const vendorOrders = await fetchVendorOrders();
        // Only show orders that have an RFQ
        setOrders(vendorOrders.filter(o => o.rfq));
        if (vendorOrders.length > 0 && !activeOrderId) setActiveOrderId(vendorOrders[0].id);
      } else {
        setOrders(clientOrders);
        if (clientOrders.length > 0 && !activeOrderId) setActiveOrderId(clientOrders[0].id);
      }
      setLoading(false);
    };
    loadChats();
  }, [mode, fetchVendorOrders, clientOrders]);

  // Load messages for the active order
  useEffect(() => {
    if (!activeOrderId) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('order_id', activeOrderId)
        .order('created_at', { ascending: true });
      
      setMessages(data || []);
    };

    fetchMessages();

    // Set up real-time subscription
    const channel = supabase
      .channel(`messages_order_${activeOrderId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `order_id=eq.${activeOrderId}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeOrderId]);

  const activeOrder = orders.find(o => o.id === activeOrderId);
  
  // Determine current user DB ID and the "other person" DB ID
  const currentUserDbId = mode === 'vendor' ? vendorProfile?.id : dbUserId;
  const otherPersonId = mode === 'vendor' ? activeOrder?.rfq?.user_id : activeOrder?.vendor_id;

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeOrderId || !currentUserDbId || !otherPersonId) return;

    const msgText = newMessage.trim();
    setNewMessage("");

    await supabase.from('messages').insert({
      order_id: activeOrderId,
      sender_id: currentUserDbId,
      receiver_id: otherPersonId,
      content: msgText,
      is_read: false
    });
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading chats...</div>;

  return (
    <div className="flex h-[calc(100vh-64px)] max-h-[800px] bg-card rounded-xl border border-border overflow-hidden shadow-card m-7">
      
      {/* Sidebar: Order List */}
      <div className="w-[320px] bg-slate-50 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border bg-white">
          <h2 className="font-bold text-foreground">Active Chats</h2>
          <p className="text-[12px] text-muted-foreground">Select an order to view messages</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {orders.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-muted-foreground">No active orders yet.</div>
          ) : (
             orders.map(order => (
               <button 
                 key={order.id}
                 onClick={() => setActiveOrderId(order.id)}
                 className={`w-full text-left p-4 border-b border-border hover:bg-white transition-colors flex items-center justify-between
                   ${activeOrderId === order.id ? 'bg-white border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'}`}
               >
                 <div className="flex-1 overflow-hidden">
                   <div className="text-[13px] font-bold text-foreground truncate">{order.rfq?.title || "Unknown RFQ"}</div>
                   <div className="text-[11.5px] text-muted-foreground truncate">
                     {mode === 'client' ? `Vendor: ${order.vendor?.name}` : `Order #${order.id.split('-')[0]}`}
                   </div>
                 </div>
                 <div className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                   order.status === 'awarded' ? 'bg-iuova-green/10 text-iuova-green' : 'bg-accent text-muted-foreground'
                 }`}>
                   {order.status}
                 </div>
               </button>
             ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      {activeOrder ? (
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-bold text-foreground">{activeOrder.rfq?.title}</h3>
              <p className="text-[12px] text-muted-foreground">
                {mode === 'client' ? activeOrder.vendor?.name : 'Client Communication'} · {activeOrder.stage}
              </p>
            </div>
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-slate-50/50">
            {messages.length === 0 ? (
              <div className="m-auto text-center text-muted-foreground py-10">
                <div className="text-4xl mb-3">👋</div>
                <div className="text-[14px] font-semibold">Start the conversation!</div>
                <div className="text-[12px]">Send a message to discuss order details.</div>
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.sender_id === currentUserDbId;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                      isMe 
                        ? 'bg-primary text-white rounded-tr-sm' 
                        : 'bg-white border border-border text-foreground rounded-tl-sm shadow-sm'
                    }`}>
                      <div className="text-[13.5px] leading-relaxed">{msg.content}</div>
                      <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        {formatTime(msg.created_at)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={sendMessage} className="p-4 bg-white border-t border-border flex items-center gap-3">
             <input 
               type="text" 
               value={newMessage}
               onChange={e => setNewMessage(e.target.value)}
               placeholder="Type your message..."
               className="flex-1 px-4 py-2.5 bg-accent border-none rounded-full text-[13.5px] outline-none focus:ring-2 focus:ring-primary/20"
             />
             <button 
               type="submit"
               disabled={!newMessage.trim()}
               className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-iuova-blue-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
             >
               <Send size={18} className="mr-0.5 mt-0.5" />
             </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-slate-50">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-[14px] font-medium">Select an order to view messages</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
