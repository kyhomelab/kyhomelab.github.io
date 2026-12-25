---
title: Hunting rogue software and removing it automatically in Defender
summary: KQL detections that find unauthorized browsers and rogue remote management tools across endpoints, paired with PowerShell that removes them silently.
order: 3
stack: [KQL, Microsoft Defender, PowerShell, Custom detection rules]
evidence:
  - label: "Write-up: hunting rogue software and automating remediation"
    href: /blog/hunting-rogue-software-automating-remediation/
  - label: Unauthorized Browser Detection query
    href: /detections/#security-unauthorized-browser-detection
---

## Problem

Unauthorized software on endpoints is a blind spot attackers use. Remote management tools that nobody approved give an attacker the same access a help desk has, and unwanted browsers sit outside the controls applied to the managed one.

## Approach

The work has two halves. KQL queries hunt for unauthorized browsers and rogue remote management tools across endpoints, and the reliable ones become Defender custom detection rules. PowerShell scripts then remove what the rules find, silently, so the fix does not depend on someone working a ticket.

The write-up walks through the queries, the detection rules and the remediation scripts in order.

<!--
TODO before this reads as a finished case study. Use lab data only, nothing from an employer environment.
- Results: how many endpoints, how many hits, how long remediation took before and after automation.
- False positives: which legitimate tools matched and how the rule was narrowed.
- Tradeoffs: silent removal versus user notification, and the rollback path.
-->
