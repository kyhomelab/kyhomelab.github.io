---
title: An Azure honeypot that publishes its own threat intelligence
summary: A hybrid cloud honeypot that captures real RDP attacks in Azure, enriches them, and publishes a public blocklist automatically. 2.7 million attempts from 527 attackers became an interactive replay map.
order: 2
stack: [Azure, Microsoft Sentinel, KQL, n8n, Infrastructure as Code, Leaflet]
evidence:
  - label: Replay the attacks on the live map
    href: /honeypot-attacks/
  - label: kyhomelab/azure-sentinel-honeypot on GitHub
    href: https://github.com/kyhomelab/azure-sentinel-honeypot
  - label: "Write-up: building the honeypot and the SOAR integration"
    href: /blog/building-cloud-to-ground-honeypot-soar/
  - label: "Write-up: replaying 2.7 million attacks on a map"
    href: /blog/replaying-honeypot-attacks-map/
---

## Problem

Detections written against sample data only prove that the query runs. I wanted a steady supply of real attacker behavior to write and test against, and I wanted the output to be useful to other people, not just to me.

## Approach

The honeypot exposes RDP to the internet from Azure and is deployed with Infrastructure as Code. Microsoft Sentinel collects the sign-in attempts, and KQL detections pick out the attackers. An n8n workflow enriches each source with threat intelligence and publishes the resulting indicators to a public blocklist feed with no manual step.

The feed's history then became a second project. 800 hourly snapshots of the blocklist were enriched with GeoIP data and turned into a replay map with a timeline, source markers and a heatmap.

## Results

- 527 unique attackers
- 2.7 million attempts
- 69 countries
- 37 days of collection

Both write-ups cover what went wrong along the way, including the escaping problem in the n8n publishing step and how it was solved.

<!--
TODO before this reads as a finished case study.
- Constraints: Azure spend for the run and the isolation controls on the VM (outbound deny, no route to the home network).
- Detections produced: list the KQL rules that came out of this data and link each one on /detections/.
- Tradeoffs and what you would change on a second run.
- Caveats: what is lab-only.
-->
