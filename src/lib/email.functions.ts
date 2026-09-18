import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().email().max(255),
  titulo: z.string().trim().min(1).max(150),
  descricao: z.string().trim().min(1).max(3000),
  responsavel: z.string().trim().min(1).max(2000),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  importancia: z.enum(["Baixa", "Média", "Alta", "Urgente"]),
});

export const sendActivityEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env["RESEND_API_KEY"];
    const from = process.env["ACTIVITY_EMAIL_FROM"] ?? "onboarding@resend.dev";

    if (!apiKey) {
      return { sent: false, reason: "missing_key" as const };
    }

    const [year, month, day] = data.data.split("-");
    const dataBR = `${day}/${month}/${year}`;

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto">
        <div style="background:#1E3A8A;color:#fff;padding:16px;text-align:center;font-weight:700;letter-spacing:1px">
          PET BIOMECANICA
        </div>
        <div style="background:#FFEA79;color:#1a1a1a;padding:20px;border-radius:0 0 12px 12px">
          <h2 style="margin:0 0 8px;font-size:18px">${data.titulo}</h2>
          <p style="margin:0 0 12px;font-size:14px">${data.descricao}</p>
          <p style="margin:0;font-size:13px"><strong>Importância:</strong> ${data.importancia}</p>
          <p style="margin:0;font-size:13px"><strong>Responsável:</strong> ${data.responsavel}</p>
          <p style="margin:0;font-size:13px"><strong>Data:</strong> ${dataBR}</p>
        </div>
      </div>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [data.email],
        subject: `Nova atividade: ${data.titulo}`,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return { sent: false, reason: "provider_error" as const, detail };
    }

    return { sent: true as const };
  });
