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
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
// My axios helper from Step 27 that points to http://localhost:8000/api/ and attaches my token - and I deleted my steps guide so that 27 now makes no sense
import api from './api';
import WeatherBanner from "./WeatherBanner";
import UnitConverterModal from "./UnitConverterModal";
import "./App.css";

// Turns an axios error into plain text for the UI: prefers the API's `error` / `detail`, then
// flattens DRF field errors ({"dose_grams": ["..."]}) into readable lines, then the fallback.
const apiErrorMessage = (err, fallback) => {
  const data = err.response?.data;
  if (typeof data === 'string' && data.length < 200 && !data.trim().startsWith('<')) return data;
  const direct = data?.error || data?.detail;
  if (direct) return direct;
  if (data && typeof data === 'object') {
    const lines = Object.entries(data)
      .map(([field, msgs]) => {
        const text = Array.isArray(msgs) ? msgs.join(' ') : typeof msgs === 'string' ? msgs : '';
        return text ? `${field.replace(/_/g, ' ')}: ${text}` : '';
      })
      .filter(Boolean);
    if (lines.length) return lines.join(' ');
  }
  return fallback;
};

// Textarea that grows with its content. CSS `field-sizing: content` does the work where supported;
// otherwise this resizes the height to fit whenever the value changes (typing, pasting, or form reset).
const supportsFieldSizing = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content');

function AutoTextarea({ value, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || supportsFieldSizing) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return <textarea ref={ref} value={value} {...props} />;
}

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
  // Which volume-to-grams converter is open: 'dose' | 'yield' | null
  const [converterMode, setConverterMode] = useState(null);
  // Account Info bar is compact by default; the inline edit form only opens on "Edit Account"
  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [savedAccountEmail, setSavedAccountEmail] = useState('');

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
      setSavedAccountEmail(profileRes.data.email || '');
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
      setMessage(
        apiErrorMessage(
          err,
          isRegister ? 'Could not create account. Please try again.' : 'Invalid username or password'
        )
      );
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
    setSavedAccountEmail('');
    setIsEditingAccount(false);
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
      setMessage(apiErrorMessage(err, 'Failed to add coffee'));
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
      setMessage(apiErrorMessage(err, 'Failed to save brew log'));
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
      setMessage(apiErrorMessage(err, 'Failed to save equipment preset'));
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
      setSavedAccountEmail(accountEmail);
      setIsEditingAccount(false);
      setMessage('Account updated!');
    } catch (err) {
      setMessage(apiErrorMessage(err, 'Failed to update account'));
    }
  };

  // Closes the Account Info edit form and discards any unsaved edits
  const handleCancelAccountEdit = () => {
    setAccountUsername(username);
    setAccountEmail(savedAccountEmail);
    setAccountPassword('');
    setIsEditingAccount(false);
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
      setMessage(apiErrorMessage(err, 'Diagnosis failed'));
    } finally {
      setDiagnosingId(null);
    }
  };

  // Wordmark swaps automatically with the OS light/dark preference
  const wordmark = (
    <picture>
      <source srcSet="/Dialedin_wordmark_icon_dark.svg" media="(prefers-color-scheme: dark)" />
      <img className="wordmark" src="/Dialedin_wordmark_icon_light.svg" alt="DialedIn — Tune Your Cup" />
    </picture>
  );

  // Saved equipment is a snapshot like "HiBrew H10A | Accs: WDT, | Details: 10s pre-infusion" (or free text);
  // split it back into Gear / Accessories / Details lines and drop trailing commas
  const parseEquipment = (text) => {
    const clean = (v) => v.trim().replace(/[,;\s]+$/, '');
    const out = { gear: [], accessories: '', details: '' };
    (text || '').split('|').forEach((part) => {
      const p = part.trim();
      if (/^accs:/i.test(p)) out.accessories = clean(p.replace(/^accs:/i, ''));
      else if (/^details:/i.test(p)) out.details = clean(p.replace(/^details:/i, ''));
      else if (p) out.gear.push(clean(p));
    });
    return { ...out, gear: out.gear.join(' | ') };
  };

  // Shared card body used by both My Brew Logs and the Discover feed
  const renderLogBody = (log, showUser = false) => {
    const stats = [
      ['Dose', log.dose_grams ? `${log.dose_grams}g in` : ''],
      ['Yield', log.yield_grams ? `${log.yield_grams}g out` : ''],
      ['Time', log.brew_time_seconds ? `${log.brew_time_seconds}s` : ''],
      ['Temp', log.water_temp_c ? formatTemp(log.water_temp_c) : ''],
      ['Grind', log.grind_setting || ''],
    ].filter(([, value]) => value);
    const gear = parseEquipment(log.equipment);
    const gearLines = [
      ['Gear', gear.gear],
      ['Accessories', gear.accessories],
      ['Details', gear.details],
    ].filter(([, value]) => value);

    return (
      <>
        <div className="log-header">
          <div className="log-heading">
            <span className="log-title">
              {showUser && <span className="log-user">@{log.username} · </span>}
              {log.coffee_roaster} — {log.coffee_name}
            </span>
            {log.brew_method && <span className="pill">{log.brew_method}</span>}
          </div>
          {log.rating ? (
            <span className="pill pill-rating">
              <span className="visually-hidden">Rating: </span>
              {log.rating}/5
            </span>
          ) : null}
        </div>

        {stats.length > 0 && (
          <dl className="log-stats">
            {stats.map(([label, value]) => (
              <div className="stat" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {log.notes && (
          <div className="log-notes">
            <span className="log-notes-label">Notes:</span>
            <p>{log.notes}</p>
          </div>
        )}

        {gearLines.length > 0 && (
          <div className="log-gear">
            {gearLines.map(([label, value]) => (
              <p key={label}>
                {label}: {value}
              </p>
            ))}
          </div>
        )}
      </>
    );
  };

  // If I'm not logged in yet, show the branded login/register card
  if (!token) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="auth-heading">
          {wordmark}
          <p className="tagline">Tune Your Cup</p>
          <div role="status" aria-live="polite">
            {message && <p className="message">{message}</p>}
          </div>

          <h1 id="auth-heading">{isRegister ? 'Register' : 'Login'}</h1>
          <form onSubmit={handleAuth}>
            <div className="field">
              <label htmlFor="auth-username">Username</label>
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            {isRegister && (
              <div className="field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
          </form>

          <button type="button" className="btn-link" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
          </button>
        </section>
      </main>
    );
  }

  const tabs = [
    ['mybrews', 'My Brews'],
    ['mycoffees', 'My Coffees'],
    ['discover', 'Discover'],
    ['myprofile', 'My Profile'],
  ];

  const resetLogForm = () => {
    setEditingLogId(null);
    setDoseGrams('');
    setYieldGrams('');
    setBrewTime('');
    setGrindSetting('');
    setWaterTemp('');
    setRating('');
    setNotes('');
  };

  // My main logged-in view
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="app-header">
        <nav className="app-nav" aria-label="Main">
          {wordmark}
          <ul className="nav-tabs">
            {tabs.map(([key, label]) => (
              <li key={key}>
                <button
                  type="button"
                  aria-current={activeTab === key ? 'page' : undefined}
                  onClick={() => setActiveTab(key)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={toggleTempUnit} aria-label={`Temperature units: °${tempUnit}. Switch units.`}>
            Units: °{tempUnit}
          </button>
          <button type="button" onClick={handleLogout}>Logout</button>
        </nav>
      </header>

      <main id="main-content" className="app-main">
        <div role="status" aria-live="polite">
          {message && <p className="message">{message}</p>}
        </div>
        <WeatherBanner tempUnit={tempUnit} />

        {activeTab === 'mycoffees' && ( // added after barebones testing to ensure active tab shows
          <section aria-labelledby="coffee-heading">
            <h2 id="coffee-heading">Add a Coffee Roast</h2>
            <form onSubmit={handleAddCoffee} className="card coffee-form">
              <div className="form-row cols-2">
                <div className="field">
                  <label htmlFor="coffee-roaster">Roaster</label>
                  <input
                    id="coffee-roaster"
                    type="text"
                    value={roaster}
                    onChange={(e) => setRoaster(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="coffee-name">Coffee Name</label>
                  <input
                    id="coffee-name"
                    type="text"
                    value={coffeeName}
                    onChange={(e) => setCoffeeName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-row cols-3">
                <div className="field">
                  <label htmlFor="coffee-origin-type">Type</label>
                  <select
                    id="coffee-origin-type"
                    value={originType}
                    onChange={(e) => setOriginType(e.target.value)}
                  >
                    <option value="">Type (Single Origin / Blend)</option>
                    <option value="Single Origin">Single Origin</option>
                    <option value="Blend">Blend</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="coffee-origin">Origin</label>
                  <input
                    id="coffee-origin"
                    type="text"
                    placeholder="e.g. Guatemala, Colombia, Honduras"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="coffee-roast-level">Roast Level</label>
                  <input
                    id="coffee-roast-level"
                    type="text"
                    value={roastLevel}
                    onChange={(e) => setRoastLevel(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="coffee-tasting-notes">Tasting Notes</label>
                <AutoTextarea
                  id="coffee-tasting-notes"
                  rows={2}
                  value={tastingNotes}
                  onChange={(e) => setTastingNotes(e.target.value)}
                />
              </div>
              <div className="button-row">
                <button type="submit">Add Coffee</button>
              </div>
            </form>

            <h3>My Coffee Roasts ({coffees.length})</h3>
            <ul className="card-list">
              {coffees.map((c) => (
                <li key={c.id}>
                  <span className="log-title">{c.roaster}</span> — {c.name} ({c.roast_level})
                  <span className="log-meta">
                    {c.origin_type && ` | ${c.origin_type}`}
                    {c.origin && ` | Origin: ${c.origin}`}
                    {c.tasting_notes && ` | Notes: ${c.tasting_notes}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {activeTab === 'mybrews' && ( // added after barebones testing to ensure active tab shows
          <section aria-labelledby="brew-heading">
            <h2 id="brew-heading">Log a Brew</h2>
            <p className="hint">
              Record your brew stats and tasting notes to track what works—and what didn't.
              Then click <strong>Diagnose Brew</strong> on any saved log below for personalized
              dial-in tweaks.
            </p>
            {coffees.length === 0 && (
              <p className="message">
                <strong>No coffees saved yet!</strong> Add a coffee or roast in{' '}
                <button type="button" className="btn-link" onClick={() => setActiveTab('mycoffees')}>
                  My Coffees
                </button>{' '}
                first, then come back here to log your brew.
              </p>
            )}
            <form onSubmit={handleAddLog} className="card form-grid">
              <div className="field">
                <label htmlFor="log-coffee">Coffee / Roast</label>
                <select
                  id="log-coffee"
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
              </div>
              <div className="field">
                <label htmlFor="log-preset">Equipment Setup</label>
                <select
                  id="log-preset"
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
              </div>
              <div className="field">
                <div className="label-row">
                  <label htmlFor="log-dose">Dose (g)</label>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setConverterMode('dose')}
                    aria-haspopup="dialog"
                  >
                    Convert volume
                    <span className="visually-hidden"> to dose in grams</span>
                  </button>
                </div>
                <input
                  id="log-dose"
                  type="number"
                  step="0.1"
                  value={doseGrams}
                  onChange={(e) => setDoseGrams(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <div className="label-row">
                  <label htmlFor="log-yield">Yield (g)</label>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setConverterMode('yield')}
                    aria-haspopup="dialog"
                  >
                    Convert volume
                    <span className="visually-hidden"> to yield in grams</span>
                  </button>
                </div>
                <input
                  id="log-yield"
                  type="number"
                  step="0.1"
                  value={yieldGrams}
                  onChange={(e) => setYieldGrams(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="log-time">Time (s)</label>
                <input
                  id="log-time"
                  type="number"
                  value={brewTime}
                  onChange={(e) => setBrewTime(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="log-grind">Grind Setting</label>
                <input
                  id="log-grind"
                  type="text"
                  value={grindSetting}
                  onChange={(e) => setGrindSetting(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="log-temp">Water Temp (°{tempUnit})</label>
                <input
                  id="log-temp"
                  type="number"
                  step="0.1"
                  value={waterTemp}
                  onChange={(e) => setWaterTemp(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="log-rating">Rating (1-5)</label>
                <input
                  id="log-rating"
                  type="number"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>
              <div className="field span-all">
                <label htmlFor="log-equipment">Equipment / Prep</label>
                <input
                  id="log-equipment"
                  type="text"
                  placeholder="e.g. HiBrew H10A, 22g basket, puck screen"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                />
              </div>
              <div className="field span-all">
                <label htmlFor="log-notes">Tasting / Dial-in Notes</label>
                <AutoTextarea
                  id="log-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="checkbox-field span-all">
                <input
                  id="log-public"
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                <label htmlFor="log-public">Share on Discover feed</label>
              </div>
              <div className="span-all button-row">
                <button type="submit">{editingLogId ? 'Update Brew Log' : 'Save Brew Log'}</button>
                {editingLogId && (
                  <button type="button" onClick={resetLogForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <h3>My Brew Logs ({logs.length})</h3>
            <ul className="card-list">
              {logs.map((log) => (
                <li key={log.id}>
                  {renderLogBody(log)}
                  <div className="log-actions">
                    <button
                      type="button"
                      onClick={() => handleDiagnoseLog(log.id)}
                      disabled={diagnosingId === log.id}
                    >
                      {diagnosingId === log.id ? 'Diagnosing...' : 'Diagnose Brew'}
                    </button>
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
                    <button type="button" className="btn-danger" onClick={() => handleDeleteLog(log.id)}>
                      Delete
                    </button>
                  </div>
                  {log.ai_diagnosis && (
                    <p className="diagnosis">
                      <span className="diagnosis-label">Barista Diagnosis:</span> {log.ai_diagnosis}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* placeholder don't forget to come back and edit this!!! */}
        {activeTab === 'discover' && (
          <section aria-labelledby="discover-heading">
            <h2 id="discover-heading">Community Discovery Feed</h2>
            {discoverLogs.length === 0 ? (
              <p>No public brews yet. Check "Share on Discover feed" when logging a brew!</p>
            ) : (
              <ul className="card-list">
                {discoverLogs.map((log) => (
                  <li key={log.id}>
                    {renderLogBody(log, true)}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {activeTab === 'myprofile' && (
          <section aria-labelledby="profile-heading">
            <h2 id="profile-heading">My Profile</h2>
            {/* Compact Account Info bar so users can update their own login credentials (username, email, password) */}
            <section className="account-bar" aria-label="Account info">
              {isEditingAccount ? (
                <form onSubmit={handleUpdateAccount} className="account-form">
                  <div className="field">
                    <label htmlFor="account-username">Username</label>
                    <input
                      id="account-username"
                      type="text"
                      autoComplete="username"
                      value={accountUsername}
                      onChange={(e) => setAccountUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="account-email">Email</label>
                    <input
                      id="account-email"
                      type="email"
                      autoComplete="email"
                      value={accountEmail}
                      onChange={(e) => setAccountEmail(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="account-password">New Password (optional)</label>
                    <input
                      id="account-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Leave blank to keep current password"
                      value={accountPassword}
                      onChange={(e) => setAccountPassword(e.target.value)}
                    />
                  </div>
                  <div className="button-row">
                    <button type="submit">Update Account</button>
                    <button type="button" onClick={handleCancelAccountEdit}>Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="account-summary">
                  <p>Logged in as: <strong>{username || 'Current user'}</strong></p>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountUsername(username);
                      setAccountEmail(savedAccountEmail);
                      setAccountPassword('');
                      setIsEditingAccount(true);
                    }}
                  >
                    Edit Account
                  </button>
                </div>
              )}
            </section>

            <div className="profile-columns">
              {/* Left column Saved equipment cards */}
              <section aria-labelledby="equipment-heading">
                <h3 id="equipment-heading">My Equipment ({equipmentPresets.length})</h3>
                {equipmentPresets.length === 0 ? (
                  <p>No equipment saved yet. Add your first setup on the right!</p>
                ) : (
                  <ul className="card-list">
                    {equipmentPresets.map((preset) => (
                      <li key={preset.id}>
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
                        <div className="log-actions">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPresetId(preset.id);
                              setPresetMethod(preset.brew_method);
                              setPresetType(preset.equipment_type);
                              setPresetAccessories(preset.accessories || '');
                              setPresetDetails(preset.details || '');
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-danger"
                            onClick={() => handleDeletePreset(preset.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Right column - Add Brew Equipment form */}
              <section className="card preset-card" aria-labelledby="preset-heading">
                <h3 id="preset-heading">
                  {editingPresetId ? 'Edit Brew Equipment' : 'Add Brew Equipment'}
                </h3>
                <p className="hint">
                  Save each brew method once. Your gear and calibration notes help the Barista Diagnosis give accurate, tailored advice.
                </p>
                <form onSubmit={handleAddPreset}>
                  <div className="field">
                    <label htmlFor="preset-method">Brew Method</label>
                    <input
                      id="preset-method"
                      type="text"
                      placeholder="Espresso, AeroPress, French Press, Moka Pot, Pour-Over, Drip, Open Pot, Instant"
                      value={presetMethod}
                      onChange={(e) => setPresetMethod(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="preset-type">Equipment Type</label>
                    <input
                      id="preset-type"
                      type="text"
                      aria-describedby="preset-type-hint"
                      placeholder="HiBrew H10A - 58mm Portafilter, Breville Bambino - 54mm, Hario V60, 8oz mug (optional)"
                      value={presetType}
                      onChange={(e) => setPresetType(e.target.value)}
                    />
                    <small id="preset-type-hint" className="hint">
                      Optional for universal methods (Moka Pot, Instant); recommended for Espresso & Pour-Over.
                    </small>
                  </div>
                  <div className="field">
                    <label htmlFor="preset-accessories">Brew Accessories</label>
                    <textarea
                      id="preset-accessories"
                      placeholder="WDT, paper/mesh filter, basket size, flow control cap, puck screen..."
                      value={presetAccessories}
                      onChange={(e) => setPresetAccessories(e.target.value)}
                      rows={2}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="preset-details">Additional Details for Brew</label>
                    <textarea
                      id="preset-details"
                      placeholder="e.g. 10s pre-infusion for espresso, paper + steel filter for AeroPress..."
                      value={presetDetails}
                      onChange={(e) => setPresetDetails(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="button-row">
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
                  </div>
                </form>
              </section>
            </div>
          </section>
        )}
      </main>

      {converterMode && (
        <UnitConverterModal
          mode={converterMode}
          onClose={() => setConverterMode(null)}
          onApply={(grams) => (converterMode === 'dose' ? setDoseGrams(grams) : setYieldGrams(grams))}
        />
      )}
    </>
  );
}

export default App;
