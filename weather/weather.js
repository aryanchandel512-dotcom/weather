const API_KEY = "fb6505cee543851b07ade6cbff263992";

function makeStars() {
  const sf = document.getElementById('starField');
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2 + 0.5;
    s.style.cssText = `width:${size}px;height:${size}px;top:${Math.random()*100}%;left:${Math.random()*100}%;animation-delay:${Math.random()*4}s;animation-duration:${2+Math.random()*3}s`;
    sf.appendChild(s);
  }
}
makeStars();

function conditionIcon(id) {
  if (id >= 200 && id < 300) return '⛈';
  if (id >= 300 && id < 400) return '🌦';
  if (id >= 500 && id < 600) return id === 511 ? '🌨' : '🌧';
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return id === 741 ? '🌫' : '🌁';
  if (id === 800) return '☀️';
  if (id === 801) return '🌤';
  if (id === 802) return '⛅';
  if (id >= 803) return '☁️';
  return '🌡';
}

function fmtTime(unix, offset) {
  const d = new Date((unix + offset) * 1000);
  let h = d.getUTCHours(), m = d.getUTCMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function windDir(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function setLoading(on) {
  document.getElementById('searchBtn').classList.toggle('loading', on);
}

function showError(msg) {
  document.getElementById('errorText').textContent = msg;
  document.getElementById('errorMsg').classList.add('visible');
  document.getElementById('weatherCard').classList.remove('visible');
  document.getElementById('hint').style.display = 'none';
}

function hideError() {
  document.getElementById('errorMsg').classList.remove('visible');
}

async function getWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) { document.getElementById('cityInput').focus(); return; }

  hideError();
  setLoading(true);

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

  try {
    const res = await fetch(url);
    const d = await res.json();
    setLoading(false);

    if (d.cod !== 200) { showError(d.message || 'City not found.'); return; }

    document.getElementById('hint').style.display = 'none';

    const wid = d.weather[0].id;
    document.getElementById('cityName').textContent = d.name;
    document.getElementById('cityCountry').textContent = d.sys.country;
    document.getElementById('localTime').innerHTML =
      fmtTime(d.dt, d.timezone) + '<br><span style="font-size:0.7rem">local time</span>';
    document.getElementById('tempMain').textContent = Math.round(d.main.temp) + '°';
    document.getElementById('tempFeels').textContent =
      `Feels like ${Math.round(d.main.feels_like)}° · ${d.weather[0].main}`;
    document.getElementById('weatherIconBig').textContent = conditionIcon(wid);
    document.getElementById('descPill').textContent = d.weather[0].description;
    document.getElementById('statHumidity').innerHTML =
      `${d.main.humidity}<span class="stat-unit">%</span>`;
    document.getElementById('statWind').innerHTML =
      `${Math.round(d.wind.speed * 3.6)}<span class="stat-unit">km/h ${windDir(d.wind.deg)}</span>`;
    document.getElementById('statPressure').innerHTML =
      `${d.main.pressure}<span class="stat-unit">hPa</span>`;
    const vis = d.visibility ? (d.visibility / 1000).toFixed(1) : '—';
    document.getElementById('statVisibility').innerHTML =
      `${vis}<span class="stat-unit">km</span>`;
    document.getElementById('sunrise').textContent = fmtTime(d.sys.sunrise, d.timezone);
    document.getElementById('sunset').textContent  = fmtTime(d.sys.sunset,  d.timezone);

    const card = document.getElementById('weatherCard');
    card.classList.remove('visible');
    void card.offsetWidth;
    card.classList.add('visible');

  } catch (err) {
    setLoading(false);
    showError('Network error. Please check your connection.');
  }
}

function quickSearch(city) {
  document.getElementById('cityInput').value = city;
  getWeather();
}

document.getElementById('cityInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') getWeather();
});