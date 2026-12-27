---
name: "Project Zeus"
description: "A Sentiment Analysis driven real-time chat moderation tool"
tags: ["University", "JS", "Discord"]
promoted: true

additional_info:
  repository: "https://github.com/kaelyx-dev/project-zeus"
  license: "MIT"
---

Project Zeus was my undergraduate thesis project for a BSc in Computer Science.
This Project looked at real-time and near-real-time automatic, context-aware moderation in online spaces.
It loaded a sentiment analysis model and took messages as they were sent and the context around them, gauging if the user was attempting to be mean or just joking.
This project was exhibited alongside other undergraduate thesis projects at REVEAL '24.

This focussed on Discord, a popular online live chat community hosting platform where Server owners and administrators could add the moderation tool as a "Bot" to their server and configure its severity and capabilities. These were then evaluated and used to calculate AOCs and F1/F2 Scores to test the capabilities of the model in correctly identifying behaviour.