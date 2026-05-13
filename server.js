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
  // add more numbers in the future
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
      risks.push("FLOOD");
      messages.push("Heavy rain detected. Boil water before drinking.");
    }

    if (temperature > 35) {
      risks.push("HEAT");
      messages.push("High temperature. Ensure children stay hydrated.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALARIA");
      messages.push("High risk of malaria. Use mosquito nets.");
    }

    if (risks.length === 0) {
      messages.push("No immediate risk.");
    }

    for (let user of users) {
      await client.messages.create({
        body: `ALERT for ${city}: ${messages.join(" | ")}`,
        from: process.env.TWILIO_PHONE,
        to: user
      });
    }

    console.log("✅ Automatic alert sent");

  } catch (error) {
    console.error("❌ Error in automatic alert:", error.message);
  }
}


//cron.schedule("*/1 * * * *", () => {
  //console.log("⏰ Running scheduled alert...");
  //sendAlert("Maputo");
//});


app.get("/", (req, res) => {
  res.send("Afyalert Backend is running 🚀");
});

// climate route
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
      risks.push("FLOOD");
      messages.push("Heavy rain detected. Boil water before drinking.");
    }

    if (temperature > 35) {
      risks.push("HEAT");
      messages.push("High temperature. Ensure children stay hydrated.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALARIA");
      messages.push("High risk of malaria. Use mosquito nets.");
    }

    if (risks.length === 0) {
      messages.push("No immediate risk.");
    }

    for (let user of users) {
      await client.messages.create({
        body: `ALERT for ${city}: ${messages.join(" | ")}`,
        from: process.env.TWILIO_PHONE,
        to: user
      });
    }

    console.log(`City: ${city}`);
    console.log(`Risks: ${risks.join(", ")}`);
    console.log(`Messages: ${messages.join(" | ")}`);

    res.json({
      status: "Alert processed",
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
      risks.push("FLOOD");
      messages.push("Heavy rain detected. Boil water before drinking.");
    }

    if (temperature > 35) {
      risks.push("HEAT");
      messages.push("High temperature. Ensure children stay hydrated.");
    }

    if (isRaining && temperature > 25) {
      risks.push("MALARIA");
      messages.push("High risk of malaria. Use mosquito nets.");
    }

    if (risks.length === 0) {
      risks.push("NONE");
      messages.push("No immediate risk.");
    }

    res.json({
      city,
      temperature,
      rain: isRaining,
      risks,
      messages
    });

  } catch (error) {
    res.send("Error fetching data");
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});;