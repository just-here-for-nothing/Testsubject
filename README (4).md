<h1 align="center">HimRakshak AI: Nepal Predictive Disaster Risk Dashboard</h1>

<p align="center">
  <b>Team Egypt</b> · Hackathon topic: <b>AI for Climate Change</b>
</p>

<p align="center">
  [ <a href="#how-to-run-it">▶ How to Run It</a> ]
  [ <a href="#whats-inside">🧩 What's Inside</a> ]
  [ <a href="#data">🗺️ Data</a> ]
  [ <a href="#team">👥 Team</a> ]
</p>

<p align="center">
  <img src="banner.svg" alt="HimRakshak AI banner" width="100%">
</p>

**Theme:** Disasters caused by climate change and their preventive measures.

Welcome to **HimRakshak AI**. *Himrakshak* means "guardian of the snow and mountains", and the project helps Nepal's communities and officials see climate-driven disaster risk and act before it happens.

Ask about any place in Nepal and the answer appears in the chat, the place is **pinned on the map**, and the **risk assessment changes at the same time**. It runs from a single HTML file, with no install and no internet.

## The Problem
Nepal is one of the countries most exposed to climate-driven disasters, and
there is no simple place to see where the risk is and what to do about it.

- **Glacial lake outbursts:** warming melts glaciers and fills lakes that can burst and flood valleys below.
- **Floods and landslides:** heavier monsoon rain washes out river banks, hill slopes and highways.
- **Forest fires:** longer dry seasons let fires spread through the Churia range and mid-hills.
- **Cold waves and fog:** harsh winter spells hit the Terai and high mountains with little warning.
- **No single view:** officials and communities check many separate sources to judge one place.

### Who is affected
- **Mountain villages** below glacial lakes, who may have only hours of warning.
- **Hill communities and highway travellers**, cut off when slopes fail and roads block.
- **Terai farming families**, exposed to floods, embankment breaches, fog and cold waves.
- **Children, elders and the sick**, who are hit hardest by cold, isolation and delayed ambulances.
- **Ward committees, district emergency centres and rescue teams**, who must decide quickly with limited information.
- **City residents**, for example in the Kathmandu Valley, where dense housing raises the cost of any disaster.

## What It Does
HimRakshak AI uses AI to **turn a question about any place in Nepal into a
map pin and a risk assessment**.

- **Ask:** type a question about a district or town in the HimAI chat.
- **Pin:** the place is marked on the map, and clicking the map works too.
- **Score:** a risk out of 100 from trigger intensity, vulnerability and population exposure.
- **Search:** 200+ places, including all 77 districts, with names on the map.
- **Drills:** six scenarios (glacial lake outburst, landslide, flood, earthquake, wildfire, cold wave) with a what-if simulator.
- **Alerts:** drill SMS and FM text in English, Romanized Nepali and Nepali.
- **Tasks:** a response board with preventive actions for each scenario.

## What's Inside

| Feature | Description | Status | Teaser |
|:---:|---|:---:|:---:|
| **Risk Map & Assessment** | Interactive Nepal map with district and place names. The risk gauge shows trigger intensity, vulnerability and population exposure, plus lives protected, loss avoided and response delay. A compound cascade shows how one hazard leads to the next. | ✅ Working | <img src="screenshots/1-overview.png" width="420" alt="Overview with map, risk assessment and cascade"> |
| **HimAI** | Ask about a district or town. The answer, a map pin and the risk numbers update together. Works offline from built-in Nepal data, and gives live answers when an AI connection is available. | ✅ Working | <img src="screenshots/2-ask-himai-pin-and-risk.png" width="420" alt="HimAI chat pinning Jumla and updating the risk assessment"> |
| **Alert Composer** | Drafts a drill SMS and a local FM announcement in English, Romanized Nepali and Nepali, with a three-step verification checklist before any warning. | ✅ Drill only | <img src="screenshots/3-alert-composer.png" width="420" alt="Alert Composer with SMS and FM drafts"> |

## How to Run It
1. Download `HimRakshak-AI.html` and open it in Chrome, Edge or Firefox. No install and no internet needed.
2. Click **Ask HimAI** and type a question, for example *"Current situation in Jumla district"*.
3. Read the answer in the chat, and watch the pin and the Risk Assessment panel update. You can also click anywhere on the map.

Live AI answers need an AI connection. Without one, HimAI answers from built-in Nepal data.

## Data
- **Source:** place names and coordinates were added by hand and are approximate; OpenStreetMap contributors for the optional Street view ([openstreetmap.org/copyright](https://www.openstreetmap.org/copyright)). Check live warnings at [DHM Nepal](https://www.dhm.gov.np) and [BIPAD Portal](https://bipadportal.gov.np).
- **What it contains:** about 218 places across Nepal, and six simulated disaster scenarios with risk numbers.
- **Period used:** seasonal estimates for the current month. These are not live forecasts, so verify life-safety actions with DHM Nepal and NDRRMA.

## Team
Team Egypt:
Aarogya byanjankar
Subham bhandari
Dipankar shakya
Milan thakali
