require("dotenv").config();

const express = require("express");
const axios = require("axios");
const twilio = require("twilio");
const cron = require("node-cron");
const cors = require("cors");

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

const app = express();
app.use(cors());

const users = [
  process.env.MY_PHONE
  // adicione mais números no futuro
];

async function sendAlert(city = "Maputo") {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.API_KEY}&units=metric`
    );

    const data = response.data;

    const temperature = data.main.temp;
    const isRaining = data.weather[0].main === "Rain";

    let risks = [];
    let messages = [];

    if (isRaining) {
      risks.push("INUNDAÇÃO");
      messages.push("Chuva intensa detetada. Ferva a água antes de beber.");
    }

    if (temperature > 35) {
      risks.push("CALOR");
      messages.push("Temperatura elevada. Garanta que as crianças se mantenham hidratadas.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALÁRIA");
      messages.push("Alto risco de malária. Use redes mosquiteiras.");
    }

    if (risks.length === 0) {
      messages.push("Sem risco imediato.");
    }

    for (let user of users) {
      await client.messages.create({
        body: `ALERTA para ${city}: ${messages.join(" | ")}`,
        from: process.env.TWILIO_PHONE,
        to: user
      });
    }

    console.log("✅ Alerta automático enviado");

  } catch (error) {
    console.error("❌ Erro no alerta automático:", error.message);
  }
}


//cron.schedule("*/1 * * * *", () => {
  //console.log("⏰ Executando alerta agendado...");
  //sendAlert("Maputo");
//});


app.get("/", (req, res) => {
  res.send("O Backend do Moyoalert está a funcionar 🚀");
});

// rota de clima
app.get("/alerta", async (req, res) => {
  try {
    const city = req.query.city || "Maputo";

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.API_KEY}&units=metric`
    );

    const data = response.data;

    const temperature = data.main.temp;
    const isRaining = data.weather[0].main === "Rain";

    let risks = [];
    let messages = [];

    if (isRaining) {
      risks.push("INUNDAÇÃO");
      messages.push("Chuva intensa detetada. Ferva a água antes de beber.");
    }

    if (temperature > 35) {
      risks.push("CALOR");
      messages.push("Temperatura elevada. Garanta que as crianças se mantenham hidratadas.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALÁRIA");
      messages.push("Alto risco de malária. Use redes mosquiteiras.");
    }

    if (risks.length === 0) {
      messages.push("Sem risco imediato.");
    }

    for (let user of users) {
      await client.messages.create({
        body: `ALERTA para ${city}: ${messages.join(" | ")}`,
        from: process.env.TWILIO_PHONE,
        to: user
      });
    }

    console.log(`Cidade: ${city}`);
    console.log(`Riscos: ${risks.join(", ")}`);
    console.log(`Mensagens: ${messages.join(" | ")}`);

    res.json({
      status: "Alerta processado",
      city,
      risks,
      messages
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: true,
      message: error.message
      });
  }
});

app.get("/clima", async (req, res) => {
  try {
    const city = req.query.city || "Maputo";

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.API_KEY}&units=metric`
    );

    const data = response.data;

    const temperature = data.main.temp;
    const isRaining = data.weather[0].main === "Rain";

    let risks = [];
    let messages = [];

    if (isRaining) {
      risks.push("INUNDAÇÃO");
      messages.push("Chuva intensa detetada. Ferva a água antes de beber.");
    }

    if (temperature > 35) {
      risks.push("CALOR");
      messages.push("Temperatura elevada. Garanta que as crianças se mantenham hidratadas.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALÁRIA");
      messages.push("Alto risco de malária. Use redes mosquiteiras.");
    }

    if (risks.length === 0) {
      risks.push("NENHUM");
      messages.push("Sem risco imediato.");
    }

    res.json({
      city,
      temperature,
      rain: isRaining,
      risks,
      messages
    });

  } catch (error) {
    res.send("Erro ao procurar dados");
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor a funcionar na porta ${PORT}`);
});