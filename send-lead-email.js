import { SmtpClient } from "https://deno.land/x/smtp/mod.ts";

export default async function (req) {
    const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { owner_email, user_email, lead_name, lead_phone, project_details, request_date, source } = await req.json();

        const client = new SmtpClient();

        // Connect to Gmail SMTP
        await client.connectTLS({
            hostname: "smtp.gmail.com",
            port: 465,
            username: Deno.env.get("GMAIL_USER"),
            password: Deno.env.get("GMAIL_PASS"),
        });

        // 1. Send Notification to Business
        await client.send({
            from: Deno.env.get("GMAIL_USER"),
            to: owner_email,
            subject: `Nuevo Lead: ${lead_name} - ${source}`,
            content: `
        Has recibido una nueva solicitud desde la web:
        
        Nombre: ${lead_name}
        Email: ${user_email}
        Teléfono: ${lead_phone}
        Detalles: ${project_details}
        Fecha: ${request_date}
        Origen: ${source}
      `,
        });

        // 2. Send Confirmation to User
        await client.send({
            from: Deno.env.get("GMAIL_USER"),
            to: user_email,
            subject: "¡Hemos recibido tu solicitud! - Espacio Closet y Cocina",
            content: `
        Hola ${lead_name},
        
        ¡Muchas gracias por contactarnos! Hemos recibido tu solicitud para ${project_details}.
        Uno de nuestros asesores se pondrá en contacto contigo muy pronto para revisar los detalles de tu proyecto.
        
        Saludos,
        El equipo de Espacio Closet y Cocina
      `,
        });

        await client.close();

        return new Response(JSON.stringify({ success: true }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 500,
        });
    }
}
