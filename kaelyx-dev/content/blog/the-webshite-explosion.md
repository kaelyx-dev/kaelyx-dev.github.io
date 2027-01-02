---
title: "The Webshite Explosion"
description: "What happens when there are a million of the same million dollar app ideas and they all look the same?"
date: 2027-01-02
category: Tech
tags: [opinion, web, security, ai]
draft: true
promoted: false
pinned: false
---

## Webshite (Noun)
* existing British and Irish slang for a bad website: https://en.wiktionary.org/wiki/webshite
* how I'm using it: looks finished, backend is falling apart
* you used to be able to tell a bad website by looking at it
* link to the proof-of-work bit in Hello World

## The app with the password in the JavaScript
* local app, no name or place
* it looked good
* why I went looking
* admin username and password in the shipped JS
* explain what that means for non-developers
* anyone could write to the database
* told the owner

## The average website
* indigo gradients, eyebrow headlines with throbbing pills, three icon cards, fake testimonials
* LLMs give you the most common answer, so you get the average website
* Adam Wathan's joke apology for Tailwind's indigo buttons: https://tannerhodges.com/blog/purple-buttons/
* nobody has really proven the indigo theory
* how many of these does my own site have?

## Why the backend is falling apart
* missing auth checks don't show up in a screenshot
* people don't ask the AI about security, so it doesn't come up
* anything sent to the browser is public, back to the app
* 170 of 1,645 scanned Lovable apps were flagged, Lovable disputes the CVE: https://www.guardlayer.io/blog/lovable-rls-vulnerability-cve-2025-48757
* AI code failed 45% of Veracode's security tests, they sell security scanning: https://www.veracode.com/resources/analyst-reports/2025-genai-code-security-report/

## Telling the owner
* shut down any criticism
* silently patched it
* stick to what I saw, don't guess why
* did the users ever find out?

## A million million-dollar ideas
* to-do lists, habit trackers, AI wrappers
* anyone can build one in a weekend now, so what is it worth?
* the app needed the owner to keep inputting data, they stopped and it died
* maintenance is most of the job

## In defence of the webshite
* more people making things is good
* early personal sites were ugly and insecure too
* annoyed at the tools and the hype, beginners are fine
* it changes when you hold other people's data

## Before you ship it
* search the built JS for passwords and secret keys
* try reading and writing while logged out, then as a different user
* get someone to try and break it
* work out who is maintaining it
* If shipping with AI, create a focus on test driven development with a security focus. look at Limiting scope and RBAC from the get go
* ending: TBD
