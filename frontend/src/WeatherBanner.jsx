import { useEffect, useState } from "react";

// Simple helper to turn ambient relative humidity into practical dial-in advice
function getHumidityTip(humidity) {
  if (humidity < 40) {
    return "Dry air alert: RDT water spritz recommended for grinder static.";
  }
  if (humidity > 65) {
    return "High humidity: Beans absorb moisture—watch for slower flow or grind a touch coarser.";
  }
  return "Balanced ambient humidity—standard grind retention and flow expected.";
}

export default function WeatherBanner({ tempUnit = "F" }) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fallback coordinates (Aromas / Monterey Bay area, CA) if user declines geolocation
    const fallbackLat = 36.8877;
    const fallbackLon = -121.6438;

    const fetchWeather = async (lat, lon, usingFallback = false) => {
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat}&longitude=${lon}` +
          `&current=temperature_2m,relative_humidity_2m` +
          `&temperature_unit=celsius`;

        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Open-Meteo returned ${res.status}`);
        }
        const data = await res.json();

        setWeather({
          tempC: data.current.temperature_2m,
          humidity: Math.round(data.current.relative_humidity_2m),
          usingFallback,
        });
      } catch (err) {
        setError("Could not load local brew-day weather.");
        console.error("Weather fetch failed:", err);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, false),
        () => fetchWeather(fallbackLat, fallbackLon, true),
        { timeout: 5000 }
      );
    } else {
      fetchWeather(fallbackLat, fallbackLon, true);
    }
  }, []);

  if (error) {
    return <p className="weather-banner">{error}</p>;
  }

  if (!weather) {
    return <p className="weather-banner">Checking local brew-day weather...</p>;
  }

  const displayTemp =
    tempUnit === "F"
      ? `${Math.round((weather.tempC * 9) / 5 + 32)}°F`
      : `${Math.round(weather.tempC)}°C`;

  return (
    <div className="weather-banner">
      <strong>Open-Meteo:</strong> {displayTemp} · {weather.humidity}% Humidity —{" "}
      {getHumidityTip(weather.humidity)}
      {weather.usingFallback ? " (default location)" : ""}
    </div>
  );
}