
export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        // CORS Headers
        const corsHeaders = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };

        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        // 1. Create Order
        if (path === "/api/create-order" && request.method === "POST") {
            try {
                const body = await request.json();
                const { name, email, phone, amount, customerId, orderNote } = body;

                const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

                // Cashfree API Endpoint
                const cfUrl = "https://api.cashfree.com/pg/orders";

                const payload = {
                    order_amount: amount || 1,
                    order_currency: "INR",
                    order_id: orderId,
                    customer_details: {
                        customer_id: customerId || `cust_${Date.now()}`,
                        customer_name: name,
                        customer_email: email,
                        customer_phone: phone
                    },
                    order_meta: {
                        return_url: `https://www.indiancreativestar.com/thank-you?order_id=${orderId}`,
                        notify_url: "https://www.indiancreativestar.com/api/webhook"
                    },
                    order_note: orderNote || "Indian Creative Star Registration"
                };

                const response = await fetch(cfUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-client-id": env.CASHFREE_APP_ID,       // Set in wrangler.toml or dashboard
                        "x-client-secret": env.CASHFREE_SECRET_KEY, // Set in wrangler.toml or dashboard
                        "x-api-version": "2023-08-01"
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                return new Response(JSON.stringify({ success: true, data }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });

            } catch (error) {
                return new Response(JSON.stringify({ success: false, error: error.message }), {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }
        }

        // 2. Verify Payment
        if (path === "/api/verify-payment" && request.method === "GET") {
            const orderId = url.searchParams.get("orderId");

            if (!orderId) {
                return new Response(JSON.stringify({ success: false, message: "Missing orderId" }), {
                    status: 400,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }

            try {
                const cfUrl = `https://api.cashfree.com/pg/orders/${orderId}/payments`;

                const response = await fetch(cfUrl, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "x-client-id": env.CASHFREE_APP_ID,
                        "x-client-secret": env.CASHFREE_SECRET_KEY,
                        "x-api-version": "2023-08-01"
                    }
                });

                const payments = await response.json();

                let orderStatus = "Failure";
                let is_paid = false;

                // Ensure payments is an array before filtering
                if (Array.isArray(payments)) {
                    if (payments.some(p => p.payment_status === "SUCCESS")) {
                        orderStatus = "Success";
                        is_paid = true;
                    } else if (payments.some(p => p.payment_status === "PENDING")) {
                        orderStatus = "Pending";
                    }
                }

                return new Response(JSON.stringify({
                    success: true,
                    data: {
                        order_id: orderId,
                        status: orderStatus,
                        is_paid: is_paid,
                        payments
                    }
                }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });

            } catch (error) {
                return new Response(JSON.stringify({ success: false, error: error.message }), {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }
        }

        return new Response("Not Found", { status: 404, headers: corsHeaders });
    }
};
