import { useState } from 'react';

function App() {
  const [username, setUsername] = useState('zoli01');
  const [password, setPassword] = useState('Alma123@');
  const [token, setToken] = useState('');
  const [feedback, setFeedback] = useState('');

  // A te saját, helyi backended címe a portszámmal, amit a képen láttunk
  const API_BASE_URL = 'http://localhost:5035';

  // --- 1. Lépés: Bejelentkezés ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setFeedback('Bejelentkezés folyamatban...');

    try {
      const response = await fetch(`${API_BASE_URL}/api/Auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const kapottToken = await response.text();
        setToken(kapottToken);
        setFeedback('✅ Sikeres bejelentkezés! Token elmentve.');
      } else {
        setFeedback('❌ Hibás felhasználónév vagy jelszó!');
      }
    } catch (hiba) {
      setFeedback('❌ Hiba történt. Biztosan fut a backend (a fekete ablak)?');
      console.error(hiba);
    }
  };

  // --- 2. Lépés: Védett végpont lekérdezése ---
  const handleProtectedRequest = async () => {
    setFeedback('Adat lekérdezése...');
    try {
      const response = await fetch(`${API_BASE_URL}/api/Auth/protected`, {
        method: 'GET',
        headers: {
          // Itt küldjük be a hitelesítő tokent a kérés fejlécében (Header)
          'Authorization': `Bearer ${token}` 
        }
      });

      if (response.ok) {
        const adat = await response.text();
        setFeedback(`🔒 Védett válasz: ${adat}`);
      } else {
        setFeedback('❌ Nincs jogosultságod! (Vagy lejárt a token)');
      }
    } catch (hiba) {
      setFeedback('❌ Hiba történt a kérés során.');
      console.error(hiba);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '400px', margin: '0 auto', textAlign: 'center' }}>
      <h2>JWT Bejelentkezés</h2>
      
      {/* Visszajelző üzenetek (sikeres/hibás) */}
      <p style={{ fontWeight: 'bold', minHeight: '20px', color: feedback.includes('❌') ? 'red' : 'green' }}>
        {feedback}
      </p>

      {/* Ha MÉG NINCS tokenünk, a bejelentkezési formot mutatjuk */}
      {!token ? (
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Felhasználónév" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            style={{ padding: '10px' }}
          />
          <input 
            type="password" 
            placeholder="Jelszó" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            style={{ padding: '10px' }}
          />
          <button type="submit" style={{ padding: '10px', cursor: 'pointer', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px' }}>
            Bejelentkezés
          </button>
        </form>
      ) : (
        /* Ha MÁR VAN tokenünk, a védett végpont gombját mutatjuk */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
            <p style={{ margin: '0 0 5px 0', fontSize: '12px', fontWeight: 'bold' }}>Kapott token:</p>
            <p style={{ fontSize: '10px', color: 'gray', wordBreak: 'break-all', margin: 0 }}>
              {token}
            </p>
          </div>
          
          <button onClick={handleProtectedRequest} style={{ padding: '10px', cursor: 'pointer', backgroundColor: '#28A745', color: 'white', border: 'none', borderRadius: '5px' }}>
            Védett adat lekérdezése (GET)
          </button>
        </div>
      )}
    </div>
  );
}

export default App;