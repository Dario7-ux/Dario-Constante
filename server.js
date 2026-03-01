require('dotenv').config();
const express = require('express');
const path = require('path');
const { Resend } = require('resend');

const app = express();
const port = process.env.PORT || 3000;

const resend = new Resend(process.env.RESEND_API_KEY);

app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'ndex.html'));
});

app.post('/api/contact', async (req, res) => {
  try {
    const { nombre, email, area, telefono, mensaje } = req.body;

    if (!nombre || !email || !area || !mensaje) {
      return res.status(400).json({ error: 'Completa todos los campos requeridos.' });
    }

    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: [process.env.TO_EMAIL],
      subject: `Nueva solicitud - ${area}`,
      reply_to: email,
      html: `
        <h2>Nueva solicitud de contratación</h2>
        <p><strong>Nombre:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Área:</strong> ${area}</p>
        <p><strong>WhatsApp:</strong> ${telefono || 'No especificado'}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${mensaje.replace(/\n/g, '<br>')}</p>
      `,
    });

    if (error) {
      return res.status(502).json({ error: error.message });
    }

    return res.status(200).json({ ok: true, message: 'Correo enviado.' });
  } catch (error) {
    return res.status(500).json({ error: 'Error al enviar.' });
  }
});

app.listen(port, () => {
  console.log(`Servidor en http://localhost:${port}`);
});