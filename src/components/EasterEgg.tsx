import { useEffect, useState } from "react";

export default function EasterEgg() {
  const [nyanEnabled, setNyanEnabled] = useState(false);
  const [bongoEnabled, setBongoEnabled] = useState(false);
  const [dancingEnabled, setDancingEnabled] = useState(false);
  const [floatingEnabled, setFloatingEnabled] = useState(false);
  const [partyEnabled, setPartyEnabled] = useState(false);

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const prefs = await window.electronAPI.preferences.get();
        const nyan = prefs["easter.nyan"] === "true";
        const bongo = prefs["easter.bongo"] === "true";
        const dancing = prefs["easter.dancing"] === "true";
        const floating = prefs["easter.floating"] === "true";
        const party = prefs["easter.party"] === "true";
        
        setNyanEnabled(nyan);
        setBongoEnabled(bongo);
        setDancingEnabled(dancing);
        setFloatingEnabled(floating);
        setPartyEnabled(party);
        
        
        if (nyan || dancing || floating || party) {
          console.log("Easter Eggs:", { nyan, bongo, dancing, floating, party });
        }
      } catch (error) {
        console.error("Failed to load preferences:", error);
      }
    };

    loadPreferences();

    
    const interval = setInterval(loadPreferences, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {nyanEnabled && (
        <div className="easter-egg-nyan">
          <img 
            src="https://media.tenor.com/AO6SLyoIk3sAAAAi/%D0%BD%D1%8F%D0%BD%D0%BA%D0%B5%D1%82%D0%BB%D0%B2.gif" 
            alt="Nyan Cat" 
            className="w-full h-full object-contain"
            onError={(e) => {
              console.error("Nyan Cat GIF failed to load");
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
      {bongoEnabled && (
        <div className="easter-egg-bongo">
          <img 
            src="https://media.tenor.com/ZZu2QC-efdUAAAAi/cute-cat-white.gif" 
            alt="Bongo Cat" 
            className="w-full h-full object-contain"
          />
        </div>
      )}
      {dancingEnabled && (
        <div className="easter-egg-dancing">
          <img 
            src="https://media.tenor.com/tpEn9Nhx-OEAAAAi/cat-wow.gif" 
            alt="Dancing Cat" 
            className="w-full h-full object-contain"
            onError={(e) => {
              console.error("Dancing Cat GIF failed to load");
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
      {floatingEnabled && (
        <div className="easter-egg-floating">
          <img 
            src="https://media.tenor.com/kb2qWxydQigAAAAi/chenille-catarpillar.gif" 
            alt="Floating Cat" 
            className="w-full h-full object-contain"
            onError={(e) => {
              console.error("Floating Cat GIF failed to load");
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
      {partyEnabled && (
        <div className="easter-egg-party">
          <img 
            src="https://media.tenor.com/VrZKjGxIIiAAAAAi/123.gif" 
            alt="Party Cat" 
            className="w-full h-full object-contain"
            onError={(e) => {
              console.error("Party Cat GIF failed to load");
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
    </>
  );
}


