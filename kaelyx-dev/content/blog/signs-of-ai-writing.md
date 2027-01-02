---
title: "AI-isms, Signs of AI writing"
description: "Looking at the evolution of AI-isms and AI mannerisms in detection of AI generated content"
date: 2027-01-02
category: "Tech"
tags: [ai, web]
draft: true
promoted: false
pinned: false
---

## It used to be easy
* emojis on every heading and bullet point
* "as an AI language model" left in by accident
* when I first started noticing it
* you could spot it without really reading it

## A rough timeline
* 2023 to early 2024: delve, tapestry, testament, "it's important to note"
* 2024 to 2025: emojis everywhere, em dashes, showcasing, fostering
* 2025 to 2026: it's not X, it's Y, and everything in threes
* now: "X rather than Y", same length sentences, hardly any punctuation except commas and full stops
* the dates overlap and old habits hang around
* Wikipedia editors keep a running list with dates: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing

## Different models, different quirks
* GPT-4 and delve, GPT-4o and emojis
* Claude used em dashes more than professional writers in a July 2026 study, ChatGPT used them less (on the Wikipedia page, find the study)
* Grok likes sciencey words: causal, empirical, correlate
* give a few models the same prompt and compare them, screenshots
* where the quirks come from: training data, human feedback, system prompts

## Academic papers started delving
* a study looked at 15 million PubMed abstracts from 2010 to 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC12219543/
* compared how often words were used in 2024 with how often you'd expect from earlier years
* "delves" came up 28 times more than expected, "underscores" 13.8, "showcasing" 10.7
* covid did this too, but with words about covid. 2024 was nearly all style words, mostly verbs
* 454 excess words in 2024, the covid peak was 190 in 2021
* at least 13.5% of 2024 abstracts went through an LLM, up to 40% in some groups
* it can't tell you whether one specific paper used AI
* some of it could be people picking the words up themselves
* using AI to tidy up your English isn't the same as faking a paper
* make a chart of "delves" by year

## Cat and mouse
* people notice a tell, it gets mocked, it gets trained or prompted out, a new one turns up
* delve dropped in arXiv abstracts after people pointed it out in early 2024, "significant" kept climbing: https://arxiv.org/abs/2502.09606
* OpenAI made ChatGPT listen when you tell it to stop using em dashes, November 2025: https://www.techcrunch.com/2025/11/14/openai-says-its-fixed-chatgpts-em-dash-problem/
* Wikipedia now lists em dashes as a historical sign
* removing one tell leaves another: fewer em dashes, far more commas and full stops
* humaniser tools, and prompts telling it to not sound like AI

## Now people are doing it too
* AI learned from us, now we're learning from it
* you read it all day: emails, LinkedIn, search results, docs
* delve, showcase, boast and meticulous went up in unscripted podcasts after ChatGPT came out, 737,000 hours of audio: https://arxiv.org/abs/2409.01754
* same paper tested it on 496 people, they picked up the chatbot's words after a short chat
* a smaller study found about three quarters of the AI words it tracked went up in speech: https://news.fsu.edu/news/education-society/2025/08/26/on-screen-and-now-irl-fsu-researchers-find-evidence-suggesting-chatgpt-influences-how-we-speak/
* these are about single words in speech, I couldn't find much on sentence structure or writing
* people copying the style on purpose because it sounds professional
* have I caught myself doing it?
* that writing ends up in training data, so it goes round again
* makes the tells worse at telling you anything

## People get caught in the middle
* people who always used em dashes now avoid them
* detectors flagged 61% of essays by non-native English speakers as AI: https://arxiv.org/abs/2304.02819
* OpenAI shut down its own detector in 2023 for low accuracy
* have I accused someone, or been accused?

## SynthID and watermarks
* hides a pattern in which words get picked, you can't see it by reading
* explain with a simple example: several words would fit, a secret key nudges the choice
* Google's Gemini has used it since 2024
* Claude uses a version of it since August 2026: https://www.anthropic.com/news/claude-text-watermark
* OpenAI has its own called textGrain, on for ChatGPT users in the EU: https://openai.com/index/eu-text-provenance/
* why now: the EU AI Act says AI content has to be marked

## Watermarks have the same problem
* short text is hard to check, rewriting or translating weakens it
* OpenAI's own numbers: catches between 42% and 69% depending on the language
* open models can just not do it
* the public can't check text, you need approved access
* nobody outside can test the claims properly: https://arxiv.org/abs/2609.09604
* no watermark doesn't mean a human wrote it

## What I look for now
* one tell means nothing, lots of them together might
* does it say anything specific, did the person actually do the thing?
* link to the proof-of-work bit in Hello World
* this list will be out of date soon, put a date on it
* ending: TBD
