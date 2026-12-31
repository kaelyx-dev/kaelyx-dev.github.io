---
title: "Using multiplayer techniques to solve web2print"
description: "Learning how multiplayer games solve lag and applying this to slow web requests"
date: 2026-12-30
category: development
tags: [web, performance, ux]
draft: true
---
## The Issue
* The SKU Matrix space is too large
* it use to take upwards of 14 seconds to calculate
* Repeated operations, slow operations
* 
### Combinatorial Explosions
* a SKU is a product plus its options, each option type has concrete sub options, these can include exclusion and inclusion tables
* an exclusion table might be a certain paper finish not being available on a certain 
* each permutation can have different per unit costs associated and different printing times and delivery restrictions
* single products can have upwards of over a million unique permutations, each with different rules
  
### Initial speed improvements
* Reduce duplicated method calls to recalculate already calculated values
* Move List gathering from ORM to DB Calls
* Go from interating to batching
* Common SKU Caching
  
### Extended issues in precomputation
* UI Elements displayed matricies, each one being its own unique sku, just grouped along all other option variation dimentions expressed along the dimension the matrix cared about.
* What does the response from the server contain?
* why does it need all the options and option values in each request, see the exclusion maps

### Multi Layer Caching

## The Solution

### The Optimistic Reconciliation Loop
* Change option
* Update local and send request
* request gets returned and overwrites local
* should be the same
* if not it 'rubber bands' back to the last known "good" sku
* How does this relate to multiplayer gameplay

### 'Rubber Banding'
* the end user should not be able to see an impossible combination of options nor order one
* Appears how it does in games, you make two contradicting updates too quickly, the last one rubber bands back to the nearest valid sku 
* How does this relate to multiplayer gameplay

### Server-side calls the shots
* The frontend stores a relative copy, when the server makes a call it updates its local copy to what it expects the server to respond with and sends the request, once the request arrives, the request completly overwrites the stored copy, it should be identical but if not the servers takes precedence.

## The UX
* avoids lockout, disabling, looks instant, reconciles in the background.