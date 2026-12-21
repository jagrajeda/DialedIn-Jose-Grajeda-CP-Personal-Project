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
// My axios helper from Step 27 that points to http://localhost:8000/api/ and attaches my token - and I deleted my steps guide so that 27 now makes no sense
import api from './api';
import WeatherBanner from "./WeatherBanner";

function App() {
  const [activeTab, setActiveTab] = useState('mybrews'); // 'mybrews' | 'mycoffees' | 'discover' | 'myprofile'
  // tracks which brew log ID is currently waiting on Gemini so I can disable/update that button
  const [diagnosingId, setDiagnosingId] = useState(null);
  // Tracks whether I'm logged in based on whether a token is saved in localStorage
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  // Lets me toggle the auth form between logging in and registering a new account
  const [isRegister, setIsRegister] = useState(false);

  // almost forgot to add my temp unit state so that I can have users toggle between farenheit or celsius
  const [tempUnit, setTempUnit] = useState(localStorage.getItem('tempUnit') || 'C'); // 'C' | 'F'

  const toggleTempUnit = () => {
    const nextUnit = tempUnit === 'C' ? 'F' : 'C';
    // this to convert any value currently typed in the Water Temp input box so it stays accurate
    if (waterTemp !== '') {
      const val = Number(waterTemp);
      if (!Number.isNaN(val)) {
        const converted =
          nextUnit === 'F' ? (val * 9) / 5 + 32 : ((val - 32) * 5) / 9;
        setWaterTemp(converted.toFixed(1));
      }
    }
    setTempUnit(nextUnit);
    localStorage.setItem('tempUnit', nextUnit);
  };

  const formatTemp = (tempC) => {
    if (tempC === null || tempC === undefined || tempC === '') return '';
    const c = Number(tempC);
    if (Number.isNaN(c)) return '';
    return tempUnit === 'F'
      ? `${((c * 9) / 5 + 32).toFixed(1)}°F`
      : `${c.toFixed(1)}°C`;
  };

  // Form fields for logging in or registering - chcanged my useState to local storage to reflect actual user and not reacts default "Current User"
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Lists of data I pull back from my Django/PostgreSQL backend
  const [coffees, setCoffees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [discoverLogs, setDiscoverLogs] = useState([]);
  // Simple status/error message so I can see right away if something fails or succeeds
  const [message, setMessage] = useState('');

  // Form fields for adding a new coffee roast
  const [roaster, setRoaster] = useState('');
  const [coffeeName, setCoffeeName] = useState('');
  const [roastLevel, setRoastLevel] = useState('');
  const [tastingNotes, setTastingNotes] = useState('');
  const [origin, setOrigin] = useState('');
  const [originType, setOriginType] = useState('');

  // Form fields for logging a new brew shot
  const [selectedCoffeeId, setSelectedCoffeeId] = useState('');
  const [brewMethod, setBrewMethod] = useState(''); // I removed Espresso here because I want the user to enter their own value
  const [doseGrams, setDoseGrams] = useState('');
  const [yieldGrams, setYieldGrams] = useState('');
  const [brewTime, setBrewTime] = useState('');
  const [grindSetting, setGrindSetting] = useState('');
  const [waterTemp, setWaterTemp] = useState('');
  const [rating, setRating] = useState('');
  const [notes, setNotes] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [equipment, setEquipment] = useState(''); // added for equipment stretch goal that ended up being less stretch and more core

  // Saved equipment presets from the user's Profile tab
  const [equipmentPresets, setEquipmentPresets] = useState([]);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [editingPresetId, setEditingPresetId] = useState(null);

  // added to help user edit saved brew log if they make a mistake like mixing up F and C temps
  const [editingLogId, setEditingLogId] = useState(null);

  // Form fields for the "ADd Brew Equipment" card on My Profile
  const [presetMethod, setPresetMethod] = useState('');
  const [presetType, setPresetType] = useState('');
  const [presetAccessories, setPresetAccessories] = useState('');
  const [presetDetails, setPresetDetails] = useState('');
  
  // Form fields for updating the logged-in user's account credentials on My Profile
  const [accountUsername, setAccountUsername] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');

  // Fetches both my coffee roast bags and my brew logs whenever I have a token
  const fetchData = async () => {
    try {
      const coffeeRes = await api.get('coffees/');
      const logRes = await api.get('logs/');
      setCoffees(coffeeRes.data);
      setLogs(logRes.data);
      const discoverRes = await api.get('logs/discover/');
      setDiscoverLogs(discoverRes.data);
      const presetRes = await api.get('logs/equipment/');
      setEquipmentPresets(presetRes.data);
      const profileRes = await api.get('users/profile/');
      setAccountUsername(profileRes.data.username || '');
      setAccountEmail(profileRes.data.email || '');
      setUsername(profileRes.data.username || '');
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
      // added this setter to save username in browser storage, so the getter at the top of App() can restore it after a refresh..
      localStorage.setItem('username', username);
      setToken(newToken);
      setMessage(isRegister ? 'Registered and logged in!' : 'Logged in!');
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Auth failed'));
    }
  };

  // Clears the saved token and wipes local state on logout - for reals this time - 
  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setToken('');
    setUsername('');
    setEmail('');
    setPassword('');
    setCoffees([]);
    setLogs([]);
    setDiscoverLogs([]);
    setEquipmentPresets([]);
    setSelectedCoffeeId('');
    setSelectedPresetId('');
    setAccountUsername('');
    setAccountEmail('');
    setAccountPassword('');
    setMessage('Logged out.');
  };

  // Adds a new coffee roast / bag to PostgreSQL via POST /api/coffees/
  const handleAddCoffee = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('coffees/', {
        roaster,
        name: coffeeName,
        origin,
        origin_type: originType,
        roast_level: roastLevel,
        tasting_notes: tastingNotes,
      });
      // Clears the form and refreshes the list so the new roast / bag appears immediately
      setRoaster('');
      setCoffeeName('');
      setOrigin('');
      setOriginType('');
      setRoastLevel('');
      setTastingNotes('');
      setMessage('Coffee roast added!');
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
      const payload = {
        coffee: Number(selectedCoffeeId),
        brew_method: brewMethod,
        dose_grams: Number(doseGrams),
        yield_grams: Number(yieldGrams),
        brew_time_seconds: brewTime ? Number(brewTime) : null,
        grind_setting: grindSetting,
        water_temp_c: waterTemp
          ? Number(
              tempUnit === 'F'
                ? (((Number(waterTemp) - 32) * 5) / 9).toFixed(1)
                : Number(waterTemp).toFixed(1)
            )
          : null,
        rating: rating ? Number(rating) : null,
        notes,
        is_public: isPublic,
        equipment,
        equipment_preset: selectedPresetId ? Number(selectedPresetId) : null,
      };

      if (editingLogId) {
        await api.patch(`logs/${editingLogId}/`, payload);
        setMessage('Brew log updated!');
      } else {
        await api.post('logs/', payload);
        setMessage('Brew log saved!');
      }

      setEditingLogId(null);
      // Clears the shot fields and refreshes the list
      setDoseGrams('');
      setYieldGrams('');
      setBrewTime('');
      setGrindSetting('');
      setWaterTemp('');
      setRating('');
      setNotes('');
      fetchData();
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Failed to save brew log'));
    }
  };

  const handleAddPreset = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = {
        brew_method: presetMethod,
        equipment_type: presetType,
        accessories: presetAccessories,
        details: presetDetails,
      };
      if (editingPresetId) {
        await api.patch(`logs/equipment/${editingPresetId}/`, payload);
      } else {
        await api.post('logs/equipment/', payload);
      }
      setEditingPresetId(null);
      setPresetMethod('');
      setPresetType('');
      setPresetAccessories('');
      setPresetDetails('');
      fetchData();
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Failed to save equipment preset'));
    }
  };

  const handleDeletePreset = async (id) => {
    try {
      await api.delete(`logs/equipment/${id}/`);
      fetchData();
    } catch (err) {
      setMessage('Failed to delete equipment preset');
    }
  };

  // this sends updated account credentials (username, email, optional password) to PUT /api/users/profile/
  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = {
        username: accountUsername,
        email: accountEmail,
      };
      // this so it only includes password if the user typed something, leaving it blank keeps their current password
      if (accountPassword) {
        payload.password = accountPassword;
      }
      const res = await api.put('users/profile/', payload);
      // to sync the updated username in both React state and localStorage so refreshes show the new name
      const updatedUsername = res.data.username;
      setUsername(updatedUsername);
      localStorage.setItem('username', updatedUsername);
      // clears the password input after saving for security/clean UX
      setAccountPassword('');
      setMessage('Account updated!');
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || 'Failed to update account'));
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

  // My main logged-in view with plain HTML forms and lists
  return (
    <div>
      <header>
        <nav style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
          <strong>DialedIn</strong>
          <button type="button" onClick={() => setActiveTab('mybrews')}>My Brews</button>
          <button type="button" onClick={() => setActiveTab('mycoffees')}>My Coffees</button>
          <button type="button" onClick={() => setActiveTab('discover')}>Discover</button>
          <button type="button" onClick={() => setActiveTab('myprofile')}>Profile</button>
          <button type="button" onClick={toggleTempUnit}>Units: °{tempUnit}</button>
          <button type="button" onClick={handleLogout}>Logout</button>
        </nav>
      </header>
      {message && <p>{message}</p>}
      <WeatherBanner tempUnit={tempUnit} />

      <hr />

{activeTab === 'mycoffees' && ( // added after barebones testing to ensure active tab shows
  <>
      <h2>Add a Coffee Roast</h2>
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
        <select
          value={originType}
          onChange={(e) => setOriginType(e.target.value)}
        >
          <option value="">Type (Single Origin / Blend)</option>
          <option value="Single Origin">Single Origin</option>
          <option value="Blend">Blend</option>
        </select>
        <input
          type="text"
          placeholder="Origin (e.g. Guatemala, Colombia, Honduras)"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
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

      <h3>My Coffee Roasts ({coffees.length})</h3>
      <ul>
        {coffees.map((c) => (
          <li key={c.id}>
            <strong>{c.roaster}</strong> — {c.name} ({c.roast_level})
            {c.origin_type && ` | ${c.origin_type}`}
            {c.origin && ` | Origin: ${c.origin}`}
            {c.tasting_notes && ` | Notes: ${c.tasting_notes}`}
          </li>
        ))}
      </ul>
      </>
)}

      <hr />

{activeTab === 'mybrews' && ( // added after barebones testing to ensure active tab shows
  <>
      <h2>Log a Brew Shot</h2>
      <p>
        Record your brew stats and tasting notes to track what works—and what didn't.
        Then click <strong>Diagnose Brew</strong> on any saved log below for personalized
        dial-in tweaks.
      </p>
      {coffees.length === 0 && (
        <p>
          <strong>No coffees saved yet!</strong> Add a coffee or roast in{' '}
          <button type="button" onClick={() => setActiveTab('mycoffees')}>
            My Coffees
          </button>{' '}
          first, then come back here to log your brew.
        </p>
      )}
      <form onSubmit={handleAddLog}>
        <select
          value={selectedCoffeeId}
          onChange={(e) => setSelectedCoffeeId(e.target.value)}
          required
        >
          <option value="" disabled>
            Select a saved coffee / roast
          </option>
          {coffees.map((c) => (
            <option key={c.id} value={c.id}>
              {c.roaster} - {c.name}
            </option>
          ))}
        </select>
 <select
          value={selectedPresetId}
          onChange={(e) => {
            const id = e.target.value;
            setSelectedPresetId(id);
            const preset = equipmentPresets.find((p) => String(p.id) === id);
            if (preset) {
              setBrewMethod(preset.brew_method);
              const snapshotParts = [
                preset.equipment_type,
                preset.accessories ? `Accs: ${preset.accessories}` : '',
                preset.details ? `Details: ${preset.details}` : '',
              ].filter(Boolean);
              setEquipment(snapshotParts.join(' | '));
            } else {
              setBrewMethod('');
              setEquipment('');
            }
          }}
          required={equipmentPresets.length > 0}
        >
          <option value="">
            {equipmentPresets.length === 0
              ? 'No equipment saved — add one on Profile'
              : 'Select saved equipment setup'}
          </option>
          {equipmentPresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.brew_method}{preset.equipment_type ? ` — ${preset.equipment_type}` : ''}
            </option>
          ))}
        </select>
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
          placeholder={`Water Temp (°${tempUnit})`}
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
        <input
          type="text"
          placeholder="Equipment / Prep (e.g. HiBrew H10A, 22g basket, puck screen)"
          value={equipment}
          onChange={(e) => setEquipment(e.target.value)}
        />
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          Share on Discover feed
        </label>
        <button type="submit">{editingLogId ? 'Update Brew Log' : 'Save Brew Log'}</button>
        {editingLogId && (
          <button
            type="button"
            onClick={() => {
              setEditingLogId(null);
              setDoseGrams('');
              setYieldGrams('');
              setBrewTime('');
              setGrindSetting('');
              setWaterTemp('');
              setRating('');
              setNotes('');
            }}
          >
            Cancel
          </button>
        )}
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
            {log.water_temp_c ? ` | Temp: ${formatTemp(log.water_temp_c)}` : ''}
            {log.rating ? ` | Rating: ${log.rating}/5` : ''}
            {log.notes ? ` | Notes: ${log.notes}` : ''}
            {log.equipment ? ` | Gear: ${log.equipment}` : ''}
            {' '}
         <button
           onClick={() => handleDiagnoseLog(log.id)}
           disabled={diagnosingId === log.id}
         >
           {diagnosingId === log.id ? 'Diagnosing...' : 'Diagnose Brew'}
         </button>
         {' '}
         <button
           type="button"
           onClick={() => {
             setEditingLogId(log.id);
             setSelectedCoffeeId(log.coffee);
             setSelectedPresetId(log.equipment_preset ? String(log.equipment_preset) : '');
             setBrewMethod(log.brew_method || '');
             setDoseGrams(log.dose_grams ?? '');
             setYieldGrams(log.yield_grams ?? '');
             setBrewTime(log.brew_time_seconds ?? '');
             setGrindSetting(log.grind_setting || '');
             setWaterTemp(
               log.water_temp_c !== null && log.water_temp_c !== undefined
                 ? tempUnit === 'F'
                   ? ((Number(log.water_temp_c) * 9) / 5 + 32).toFixed(1)
                   : String(log.water_temp_c)
                 : ''
             );
             setRating(log.rating ?? '');
             setNotes(log.notes || '');
             setIsPublic(Boolean(log.is_public));
             setEquipment(log.equipment || '');
             window.scrollTo({ top: 0, behavior: 'smooth' });
           }}
         >
           Edit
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
    </>
  )}

    {/* placeholder don't forget to come back and edit this!!! */}
    {activeTab === 'discover' && (
  <section>
    <h2>Community Discovery Feed</h2>
    {discoverLogs.length === 0 ? (
      <p>No public brews yet. Check "Share on Discover feed" when logging a shot!</p>
    ) : (
      <ul>
        {discoverLogs.map((log) => (
          <li key={log.id}>
            <strong>@{log.username} - {log.coffee_roaster} — {log.coffee_name}</strong>{' '}
            ({log.brew_method}) | {log.dose_grams}g in / {log.yield_grams}g out
            {log.brew_time_seconds ? ` in ${log.brew_time_seconds}s` : ''}
            {log.grind_setting ? ` | Grind: ${log.grind_setting}` : ''}
            {log.water_temp_c ? ` | Temp: ${formatTemp(log.water_temp_c)}` : ''}
            {log.rating ? ` | Rating: ${log.rating}/5` : ''}
            {log.notes ? ` | Notes: ${log.notes}` : ''}
            {log.equipment ? ` | Gear: ${log.equipment}` : ''}
          </li>
        ))}
      </ul>
    )}
  </section>
)}
{activeTab === 'myprofile' && (
        <section>
          <h2>My Profile</h2>
          <p>Logged in as: {username || 'Current user'}</p>

          {/* Account Info card so users can update their own login credentials (username, email, password) */}
          <div
            style={{
              backgroundColor: '#f0f0f0',
              color: '#111',
              padding: '16px',
              borderRadius: '12px',
              maxWidth: '420px',
              marginTop: '12px',
            }}
          >
            <h3 style={{ marginTop: 0 }}>Account Info</h3>
            <form onSubmit={handleUpdateAccount} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label>
                <strong>Username:</strong>
                <input
                  type="text"
                  value={accountUsername}
                  onChange={(e) => setAccountUsername(e.target.value)}
                  required
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                />
              </label>
              <label>
                <strong>Email:</strong>
                <input
                  type="email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                />
              </label>
              <label>
                <strong>New Password (optional):</strong>
                <input
                  type="password"
                  placeholder="Leave blank to keep current password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                />
              </label>
              <button type="submit">Update Account</button>
            </form>
          </div>

          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap', marginTop: '16px' }}>
            {/* Left column Saved equipment cards */}
            <div style={{ flex: '1 1 320px' }}>
              <h3>My Equipment ({equipmentPresets.length})</h3>
              {equipmentPresets.length === 0 ? (
                <p>No equipment saved yet. Add your first setup on the right!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {equipmentPresets.map((preset) => (
                    <div
                      key={preset.id}
                      style={{
                        backgroundColor: '#5ec3f6',
                        color: '#111',
                        padding: '12px',
                        borderRadius: '6px',
                      }}
                    >
                      <div><strong>(Brew Method) {preset.brew_method}:</strong></div>
                      {preset.equipment_type && (
                        <div><strong>(Equip Type):</strong> {preset.equipment_type}</div>
                      )}
                      {preset.accessories && (
                        <div><strong>Accs:</strong> {preset.accessories}</div>
                      )}
                      {preset.details && (
                        <div><strong>Details:</strong> {preset.details}</div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPresetId(preset.id);
                          setPresetMethod(preset.brew_method);
                          setPresetType(preset.equipment_type);
                          setPresetAccessories(preset.accessories || '');
                          setPresetDetails(preset.details || '');
                        }}
                        style={{ marginTop: '8px', marginRight: '8px' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        style={{ marginTop: '8px' }}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right column - Add Brew Equipment form */}
            <div
              style={{
                flex: '1 1 320px',
                backgroundColor: '#f7d154',
                color: '#111',
                padding: '16px',
                borderRadius: '12px',
              }}
            >
              <h3 style={{ marginTop: 0, textAlign: 'center' }}>
                {editingPresetId ? 'Edit Brew Equipment' : 'Add Brew Equipment'}
                </h3>
                <p style={{ fontSize: '0.85rem', marginTop: '-8px', marginBottom: '12px', textAlign: 'center' }}>
                  Save each brew method once. Your gear and calibration notes help the Barista Diagnosis give accurate, tailored advice.
                  </p>
                  <form onSubmit={handleAddPreset} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label>
                  <strong>Brew Method:</strong>
                  <input
                    type="text"
                    placeholder="Espresso, AeroPress, French Press, Moka Pot, Pour-Over, Drip, Open Pot, Instant"
                    value={presetMethod}
                    onChange={(e) => setPresetMethod(e.target.value)}
                    required
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>
                <label>
                  <strong>Equipment Type:</strong>
                  <input
                    type="text"
                    placeholder="HiBrew H10A - 58mm Portafilter, Breville Bambino - 54mm, Hario V60, 8oz mug (optional)"
                    value={presetType}
                    onChange={(e) => setPresetType(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                  <small style={{ display: 'block', marginTop: '2px', opacity: 0.85 }}>
                    Optional for universal methods (Moka Pot, Instant); recommended for Espresso & Pour-Over.
                  </small>
                </label>
                <label>
                  <strong>Brew Accessories:</strong>
                  <textarea
                    placeholder="WDT, paper/mesh filter, basket size, flow control cap, puck screen..."
                    value={presetAccessories}
                    onChange={(e) => setPresetAccessories(e.target.value)}
                    rows={2}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>
                <label>
                  <strong>Additional Details for Brew:</strong>
                  <textarea
                    placeholder="e.g. 10s pre-infusion for espresso, paper + steel filter for AeroPress..."
                    value={presetDetails}
                    onChange={(e) => setPresetDetails(e.target.value)}
                    rows={3}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>
                <button type="submit">{editingPresetId ? 'Update Equipment' : 'Save Equipment'}</button>
                {editingPresetId && (
                  <button
                  type="button"
                  onClick={() => {
                    setEditingPresetId(null);
                    setPresetMethod('');
                    setPresetType('');
                    setPresetAccessories('');
                    setPresetDetails('');
                  }}
                  >
                    Cancel
                    </button>
                  )}
              </form>
            </div>
          </div>
        </section>
      )}
      </div>
  );
}

export default App;