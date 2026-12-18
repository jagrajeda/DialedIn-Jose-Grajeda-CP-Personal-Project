// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App
// I know Linus had mentioned to just delete this in projects like this but I'm still nervous bout simply removing things

// Starting off with the standard React hooks for storing data in state and running code when the page loads
import { useEffect, useState } from 'react';
// My axios helper from Step 27 that points to http://localhost:8000/api/ and attaches my token
import api from './api';
import WeatherBanner from "./WeatherBanner";

function App() {
  // Tracks which brew log ID is currently waiting on Gemini so I can disable/update that button
  const [diagnosingId, setDiagnosingId] = useState(null);
  // Tracks whether I'm logged in based on whether a token is saved in localStorage
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  // Lets me toggle the auth form between logging in and registering a new account
  const [isRegister, setIsRegister] = useState(false);

  // Form fields for logging in or registering
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Lists of data I pull back from my Django/PostgreSQL backend
  const [coffees, setCoffees] = useState([]);
  const [logs, setLogs] = useState([]);
  // Simple status/error message so I can see right away if something fails or succeeds
  const [message, setMessage] = useState('');

  // Form fields for adding a new coffee bag
  const [roaster, setRoaster] = useState('');
  const [coffeeName, setCoffeeName] = useState('');
  const [roastLevel, setRoastLevel] = useState('Medium');
  const [tastingNotes, setTastingNotes] = useState('');

  // Form fields for logging a new brew shot
  const [selectedCoffeeId, setSelectedCoffeeId] = useState('');
  const [brewMethod, setBrewMethod] = useState('Espresso');
  const [doseGrams, setDoseGrams] = useState('');
  const [yieldGrams, setYieldGrams] = useState('');
  const [brewTime, setBrewTime] = useState('');
  const [grindSetting, setGrindSetting] = useState('');
  const [waterTemp, setWaterTemp] = useState('');
  const [rating, setRating] = useState('');
  const [notes, setNotes] = useState('');

  // Fetches both my coffee bags and my brew logs whenever I have a token
  const fetchData = async () => {
    try {
      const coffeeRes = await api.get('coffees/');
      const logRes = await api.get('logs/');
      setCoffees(coffeeRes.data);
      setLogs(logRes.data);
      // Automatically picks the first coffee bag in the dropdown if none is selected yet
      if (coffeeRes.data.length > 0 && !selectedCoffeeId) {
        setSelectedCoffeeId(coffeeRes.data[0].id);
      }
    } catch (err) {
      setMessage('Could not load data. Check if Django is running or try logging in again.');
    }
  };

  // Runs automatically whenever the token changes (on page load or right after login)
  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Handles both login and registration form submits
  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const endpoint = isRegister ? 'users/register/' : 'users/login/';
      const payload = isRegister
        ? { username, email, password }
        : { username, password };

      const res = await api.post(endpoint, payload);
      // Saves the token Django sends back so future requests stay logged in
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setMessage(isRegister ? 'Registered and logged in!' : 'Logged in!');
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Auth failed'));
    }
  };

  // Clears the saved token and wipes local state on logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setCoffees([]);
    setLogs([]);
    setSelectedCoffeeId('');
    setMessage('Logged out.');
  };

  // Adds a new coffee bag to PostgreSQL via POST /api/coffees/
  const handleAddCoffee = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('coffees/', {
        roaster,
        name: coffeeName,
        roast_level: roastLevel,
        tasting_notes: tastingNotes,
      });
      // Clears the form and refreshes the list so the new bag appears immediately
      setRoaster('');
      setCoffeeName('');
      setTastingNotes('');
      setMessage('Coffee bag added!');
      fetchData();
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Failed to add coffee'));
    }
  };

  // Adds a new brew log to PostgreSQL via POST /api/logs/
  const handleAddLog = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('logs/', {
        coffee: Number(selectedCoffeeId),
        brew_method: brewMethod,
        dose_grams: Number(doseGrams),
        yield_grams: Number(yieldGrams),
        brew_time_seconds: brewTime ? Number(brewTime) : null,
        grind_setting: grindSetting,
        water_temp_c: waterTemp ? Number(waterTemp) : null,
        rating: rating ? Number(rating) : null,
        notes,
      });
      // Clears the shot fields and refreshes the list
      setDoseGrams('');
      setYieldGrams('');
      setBrewTime('');
      setGrindSetting('');
      setWaterTemp('');
      setRating('');
      setNotes('');
      setMessage('Brew log saved!');
      fetchData();
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Failed to save brew log'));
    }
  };

  // Deletes a single brew log by id
  const handleDeleteLog = async (id) => {
    try {
      await api.delete(`logs/${id}/`);
      setMessage('Brew log deleted.');
      fetchData();
    } catch (err) {
      setMessage('Failed to delete brew log.');
    }
  };

  // this calls POST /api/logs/<id>/diagnose/ so Django hits Gemini with my serverside API key
  const handleDiagnoseLog = async (id) => {
    setDiagnosingId(id);
    setMessage('');
    try {
      await api.post(`logs/${id}/diagnose/`);
      setMessage('Diagnosis complete!');
      // Refresh the list so the saved ai_diagnosis shows up right under the shot
      fetchData();
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Diagnosis failed'));
    } finally {
      setDiagnosingId(null);
    }
  };

  // If I'm not logged in yet, show just the plain login/register form
  if (!token) {
    return (
      <div>
        <h1>DialedIn (Barebones Test UI)</h1>
        {message && <p>{message}</p>}

        <h2>{isRegister ? 'Register' : 'Login'}</h2>
        <form onSubmit={handleAuth}>
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          {isRegister && (
            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
        </form>

        <button onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
        </button>
      </div>
    );
  }

  // Main logged-in view with plain HTML forms and lists
  return (
    <div>
      <h1>DialedIn (Barebones Test UI)</h1>
      <button onClick={handleLogout}>Logout</button>
      {message && <p>{message}</p>}
      <WeatherBanner />

      <hr />

      <h2>Add a Coffee Bag</h2>
      <form onSubmit={handleAddCoffee}>
        <input
          type="text"
          placeholder="Roaster"
          value={roaster}
          onChange={(e) => setRoaster(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Coffee Name"
          value={coffeeName}
          onChange={(e) => setCoffeeName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Roast Level"
          value={roastLevel}
          onChange={(e) => setRoastLevel(e.target.value)}
        />
        <input
          type="text"
          placeholder="Tasting Notes"
          value={tastingNotes}
          onChange={(e) => setTastingNotes(e.target.value)}
        />
        <button type="submit">Add Coffee</button>
      </form>

      <h3>My Coffee Bags ({coffees.length})</h3>
      <ul>
        {coffees.map((c) => (
          <li key={c.id}>
            <strong>{c.roaster}</strong> — {c.name} ({c.roast_level})
            {c.tasting_notes ? ` | Notes: ${c.tasting_notes}` : ''}
          </li>
        ))}
      </ul>

      <hr />

      <h2>Log a Brew Shot</h2>
      <form onSubmit={handleAddLog}>
        <select
          value={selectedCoffeeId}
          onChange={(e) => setSelectedCoffeeId(e.target.value)}
          required
        >
          <option value="" disabled>
            Select a coffee bag
          </option>
          {coffees.map((c) => (
            <option key={c.id} value={c.id}>
              {c.roaster} - {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Method (e.g. Espresso)"
          value={brewMethod}
          onChange={(e) => setBrewMethod(e.target.value)}
        />
        <input
          type="number"
          step="0.1"
          placeholder="Dose (g)"
          value={doseGrams}
          onChange={(e) => setDoseGrams(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.1"
          placeholder="Yield (g)"
          value={yieldGrams}
          onChange={(e) => setYieldGrams(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Time (s)"
          value={brewTime}
          onChange={(e) => setBrewTime(e.target.value)}
        />
        <input
          type="text"
          placeholder="Grind Setting"
          value={grindSetting}
          onChange={(e) => setGrindSetting(e.target.value)}
        />
        <input
          type="number"
          step="0.1"
          placeholder="Water Temp (°C)"
          value={waterTemp}
          onChange={(e) => setWaterTemp(e.target.value)}
        />
        <input
          type="number"
          min="1"
          max="5"
          placeholder="Rating (1-5)"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
        />
        <input
          type="text"
          placeholder="Tasting / Dial-in Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button type="submit">Save Brew Log</button>
      </form>

      <h3>My Brew Logs ({logs.length})</h3>
      <ul>
        {logs.map((log) => (
          <li key={log.id}>
            <strong>
              {log.coffee_roaster} - {log.coffee_name}
            </strong>{' '}
            ({log.brew_method}) | {log.dose_grams}g in / {log.yield_grams}g out
            {log.brew_time_seconds ? ` in ${log.brew_time_seconds}s` : ''}
            {log.grind_setting ? ` | Grind: ${log.grind_setting}` : ''}
            {log.water_temp_c ? ` | Temp: ${log.water_temp_c}°C` : ''}
            {log.rating ? ` | Rating: ${log.rating}/5` : ''}
            {log.notes ? ` | Notes: ${log.notes}` : ''}
            {' '}
         <button
           onClick={() => handleDiagnoseLog(log.id)}
           disabled={diagnosingId === log.id}
         >
           {diagnosingId === log.id ? 'Diagnosing...' : 'Diagnose Shot'}
         </button>
         {' '}
         <button onClick={() => handleDeleteLog(log.id)}>Delete</button>
         {log.ai_diagnosis && (
           <p>
             <strong>Barista Diagnosis:</strong> {log.ai_diagnosis}
           </p>
         )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;