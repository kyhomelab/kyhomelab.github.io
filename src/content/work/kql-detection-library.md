---
title: A public KQL detection library for Sentinel and Defender XDR
summary: Detections and hunting queries for identity attacks, endpoint tradecraft, audit changes and vulnerability triage, kept in one public repository and published to this site on every build.
order: 1
stack: [KQL, Microsoft Sentinel, Defender XDR, Entra ID, Python]
evidence:
  - label: Browse every query on this site
    href: /detections/
  - label: kyhomelab/kql-queries on GitHub
    href: https://github.com/kyhomelab/kql-queries
---

## Problem

Detections that live only in a portal are hard to review, hard to reuse and impossible to show anyone. I wanted every query I rely on in one place, readable by itself, with enough context that another analyst could pick it up cold.

## Approach

Each query is a single `.kql` file with a header that states its title, what it detects and its category. The repository is organized into four categories: Security, Audit, Identity and Performance.

Coverage includes identity attacks (impossible travel, MFA fatigue, suspicious mailbox rules), endpoint tradecraft (LOLBin remote payload execution, Defender tampering, rare parent and child process chains, suspicious PowerShell), network hunts (DNS tunneling, Tor activity) and audit monitoring (admin role assignments, Conditional Access policy changes, OAuth consent grants).

A small Python tool, `sanitize_kql.py`, strips environment-specific values from a query before it is published.

## Evidence

The [Detections](/detections/) page is generated straight from the repository at build time. Nothing is copied by hand, so the page and the repository cannot drift apart.

<!--
TODO before this reads as a finished case study. Fill these in from your own lab or tenant only.
- Results: for 2 or 3 flagship rules, the alert volume and false positive rate before and after tuning.
- Testing: how each rule is validated (replayed logs, Atomic Red Team, honeypot data).
- Tradeoffs: one detection you narrowed or rejected, and why.
- Next: detection-as-code pipeline (YAML metadata, CI lint and tests, OIDC deploy to Sentinel) and the ATT&CK coverage map.
-->
