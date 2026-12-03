---
title: "Write the evals before the feature"
description: "The single engineering habit that separates AI features people trust from ones they quietly switch off, explained for business owners, not engineers."
date: 2026-09-08
updated: 2026-12-01
author: "Ewald Weizenbauer"
readingTime: 8
tags: ["AI Development", "Engineering"]
seoTitle: "Write the Evals Before the AI Feature"
---
If you only take one practice from how we build AI systems, take this one: write the evaluation set before you write the prompt.

It sounds like an engineering detail. It is actually the thing that decides whether a business can trust an AI system, change it safely, and prove to anyone, a board, an auditor, a customer, that it works. This article explains what an evaluation set is, what it looks like on a real project, and why it matters to the person paying for the work.

## What an evaluation set is

An evaluation set, or eval set, is a collection of real inputs paired with the answers a domain expert would accept. For a quoting assistant it is survey notes paired with the quote an experienced estimator produced. For a policy assistant it is questions carers actually asked paired with the correct, cited answer. For a product data engine it is supplier documents paired with the listing a good merchandiser would write.

Run the AI system across the set and you get a score: the proportion of cases it handled acceptably. That score is the single most useful number in the project.

## What it looks like in practice

For a quoting assistant we built for a construction firm, the eval set was sixty past quotes. Before anyone used the assistant on a live job, we could say that it matched the estimator within tolerance on 54 of 60, and we could see exactly which six it missed and why.

Three of those six were not model failures at all. The rate book the firm had given us had gaps that the estimator filled from memory. Fixing the rate book fixed the misses. We would never have found that by looking at a demo, because a demo shows you the cases that work.

The other three were genuinely hard cases: unusual jobs where the assistant should ask a human rather than guess. So we taught it to recognise them and route them. The score went to 59 of 60, and the one remaining miss became the first item on the improvement list.

## Why it changes the conversation with the business

An eval score is a number a director can be held to. It turns "the AI seems to be working" into "the AI is right on 93 per cent of the cases we care about, and here are the seven per cent, and here is what we are doing about them". That is a sentence you can put in a board paper. "It seems fine" is not.

It also makes the trade-offs visible. A faster, cheaper model that scores 88 against one that scores 95 is now a business decision with numbers attached, rather than an engineer's preference.

## Why it matters after launch

AI providers update their models without asking. A system that scored 95 in March can quietly score 85 in June because something changed upstream. Without an eval set you find out when a customer complains. With one, you re-run the set on every update, automatically, and you find out before anyone outside the building does.

The same applies when you want to switch providers. Re-run the set against the new model. If the score holds, switch. If it does not, you have just saved yourself a very awkward month.

## How big does the set need to be?

Smaller than people fear. Thirty to fifty real cases will expose most of the problems in a focused workflow. The important things are that the cases are real rather than invented, that they include the awkward ones, and that someone who knows the domain has agreed what a good answer looks like.

The set grows over time. Every case the system gets wrong in production goes into it, so the test gets harder as the system gets better.

## What to ask a supplier

If someone is building an AI system for you, three questions will tell you a great deal:

- What is the evaluation set, and who agreed the answers?
- What does it score today, and what will trigger a re-run?
- Can we see the cases it gets wrong?

A supplier who cannot answer those is selling you a demo. We build an eval set for every [AI product](/services/ai-product-development) and every [automation](/services/process-automation) we ship, and it is the first thing we show at the demo on day ten of a [sprint](/services/ten-day-ai-sprint).
