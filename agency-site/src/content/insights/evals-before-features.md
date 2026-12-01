---
title: "Write the evals before the feature"
description: "The single engineering habit that separates AI features people trust from ones they switch off."
date: 2026-09-08
author: "Founder name"
readingTime: 6
tags: ["AI Development", "Engineering"]
---
If you only take one practice from how we build AI features, take this one: write the evaluation set before you write the prompt.

An eval set is a few dozen to a few hundred real inputs with the answers a domain expert would accept. It gives you a score, which means you can compare models, prompts and retrieval settings objectively, catch regressions when a provider updates a model, and show stakeholders a number instead of a vibe.

## What goes in

- Real inputs, including the ugly ones.
- Expected outputs or a rubric for judging them.
- A handful of adversarial cases: prompt injection, out-of-scope questions, requests for data the user should not see.

## What it buys you

Confidence to ship, and a safety net every time anything changes.

## What this looks like in practice

For a quoting assistant we built for a construction firm, the eval set was sixty past quotes: the survey notes going in, the priced schedule that an experienced estimator produced. Before anyone used the assistant on a live job, we could say that it matched the estimator within tolerance on 54 of 60, and we could see exactly which six it missed and why. Three of those were a rate-book problem rather than a model problem, which we would never have found by looking at a demo.

## How big does the set need to be?

Smaller than people fear. Thirty to fifty real cases will expose most problems in a focused workflow. The important thing is that they are real, that they include the awkward ones, and that someone who knows the domain has agreed what a good answer looks like. The set grows over time as the system meets cases it gets wrong.

## Why this matters for the business, not just the engineers

An eval score is the number a director can be held to. It turns "the AI seems to be working" into "the AI is right 93 per cent of the time on the cases we care about, and here are the seven per cent". It is also what lets you change model or vendor without fear, because you can re-run the set and see whether anything got worse. We build one for every [AI product](/services/ai-product-development) and every [automation](/services/process-automation) we ship.
